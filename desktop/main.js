const { app, BrowserWindow, ipcMain, dialog, Tray, nativeImage, shell } = require('electron');
const path = require('path');
const chokidar = require('chokidar');
const Store = require('electron-store');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const store = new Store();
let mainWindow = null;
let tray = null;
let watcher = null;

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://xxx.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';

const BUCKET_NAME = 'screenshots';
const WEB_APP_URL = process.env.WEB_APP_URL || 'http://localhost:3000';

function getScreenshotsPath() {
  const platform = process.platform;
  const home = process.env.USERPROFILE || process.env.HOME;
  if (platform === 'win32') {
    return path.join(home, 'Pictures', 'Screenshots');
  }
  if (platform === 'darwin') {
    return path.join(home, 'Desktop');
  }
  return path.join(home, 'Pictures');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 500,
    height: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'icon.png')
  });

  mainWindow.loadFile('index.html');
  mainWindow.setMenuBarVisibility(false);

  mainWindow.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => { mainWindow = null; });
}

function createTray() {
  const iconPath = path.join(__dirname, 'icon.png');
  tray = new Tray(nativeImage.createFromPath(iconPath));
  tray.setToolTip('GrabFind - Ekran görüntülerini izliyor');
  tray.on('double-click', () => mainWindow?.show());
  tray.on('click', () => mainWindow?.show());
}

app.setAsDefaultProtocolClient('grabfind');

app.on('open-url', (event, url) => {
  event.preventDefault();
  handleAuthCallback(url);
});

app.whenReady().then(() => {
  createWindow();
  createTray();

  const savedUrl = process.argv.find(a => a.startsWith('grabfind://'));
  if (savedUrl) handleAuthCallback(savedUrl);

  ipcMain.handle('get-config', () => ({
    watchPath: store.get('watchPath', getScreenshotsPath()),
    isLoggedIn: !!store.get('accessToken'),
    webAppUrl: WEB_APP_URL
  }));

  ipcMain.handle('select-folder', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory']
    });
    if (!result.canceled && result.filePaths[0]) {
      store.set('watchPath', result.filePaths[0]);
      return result.filePaths[0];
    }
    return null;
  });

  ipcMain.handle('connect', () => {
    const url = `${WEB_APP_URL}/desktop-auth`;
    shell.openExternal(url);
  });

  ipcMain.handle('set-tokens', (_, { accessToken, refreshToken }) => {
    store.set('accessToken', accessToken);
    store.set('refreshToken', refreshToken);
    startWatching();
  });

  ipcMain.handle('logout', () => {
    store.delete('accessToken');
    store.delete('refreshToken');
    stopWatching();
  });

  ipcMain.handle('start-watching', () => startWatching());
  ipcMain.handle('stop-watching', () => stopWatching());

  if (store.get('accessToken')) {
    startWatching();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => mainWindow?.show());

app.on('before-quit', () => {
  app.isQuitting = true;
  stopWatching();
});

function handleAuthCallback(url) {
  try {
    const u = new URL(url);
    const params = u.searchParams || new URLSearchParams(u.hash?.slice(1) || '');
    const accessToken = params.get('access_token') || u.searchParams?.get('access_token');
    const refreshToken = params.get('refresh_token') || u.searchParams?.get('refresh_token');
    if (accessToken && refreshToken) {
      store.set('accessToken', accessToken);
      store.set('refreshToken', refreshToken);
      mainWindow?.webContents.send('auth-success');
      startWatching();
    }
  } catch (e) {
    console.error('Auth callback error:', e);
  }
}

async function uploadScreenshot(filePath) {
  const accessToken = store.get('accessToken');
  const refreshToken = store.get('refreshToken');
  if (!accessToken || !SUPABASE_URL || !SUPABASE_ANON_KEY) return;

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } }
  });

  try {
    const { data: { user } } = await supabase.auth.getUser(accessToken);
    if (!user) {
      const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
      if (error) throw error;
      store.set('accessToken', data.session.access_token);
      store.set('refreshToken', data.session.refresh_token);
      return uploadScreenshot(filePath);
    }

    let bid;
    const { data: boards } = await supabase.from('boards').select('id').eq('user_id', user.id).limit(1);
    if (boards?.[0]?.id) {
      bid = boards[0].id;
    } else {
      const { data: newBoard } = await supabase.from('boards').insert({ user_id: user.id, name: 'Genel', color: '#22c55e' }).select('id').single();
      if (!newBoard) throw new Error('Board oluşturulamadı');
      bid = newBoard.id;
    }
    const fileId = require('crypto').randomUUID();
    const ext = path.extname(filePath) || '.png';
    const storagePath = `${user.id}/${fileId}${ext}`;

    const fileBuffer = fs.readFileSync(filePath);
    const { error: uploadErr } = await supabase.storage.from(BUCKET_NAME).upload(storagePath, fileBuffer, { contentType: `image/${ext.slice(1)}` });
    if (uploadErr) throw uploadErr;

    const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(storagePath);
    const title = path.basename(filePath, ext);

    await supabase.from('screenshots').insert({
      user_id: user.id,
      board_id: bid,
      title: title,
      tags: [],
      image_url: urlData.publicUrl
    });

    mainWindow?.webContents.send('upload-success', title);
  } catch (e) {
    console.error('Upload error:', e);
    mainWindow?.webContents.send('upload-error', e.message);
  }
}

function startWatching() {
  stopWatching();
  const watchPath = store.get('watchPath', getScreenshotsPath());
  if (!fs.existsSync(watchPath)) {
    fs.mkdirSync(watchPath, { recursive: true });
  }

  watcher = chokidar.watch(watchPath, {
    ignored: /(^|[\/\\])\../,
    persistent: true,
    ignoreInitial: true
  });

  watcher.on('add', (filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    if (['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
      setTimeout(() => uploadScreenshot(filePath), 500);
    }
  });

  mainWindow?.webContents.send('watch-started', watchPath);
}

function stopWatching() {
  if (watcher) {
    watcher.close();
    watcher = null;
  }
  mainWindow?.webContents.send('watch-stopped');
}
