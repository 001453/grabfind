const pathEl = document.getElementById('watchPath');
const watchStatusEl = document.getElementById('watchStatus');
const loggedOut = document.getElementById('loggedOut');
const loggedIn = document.getElementById('loggedIn');
const lastUpload = document.getElementById('lastUpload');
const lastUploadText = document.getElementById('lastUploadText');

async function loadConfig() {
  const cfg = await window.grabfind.getConfig();
  pathEl.textContent = cfg.watchPath;
  if (cfg.isLoggedIn) {
    loggedOut.classList.add('hidden');
    loggedIn.classList.remove('hidden');
  } else {
    loggedOut.classList.remove('hidden');
    loggedIn.classList.add('hidden');
  }
}

document.getElementById('btnConnect').addEventListener('click', () => {
  window.grabfind.connect();
  watchStatusEl.textContent = 'Tarayıcıda giriş yapın. Giriş sonrası otomatik bağlanacak.';
  watchStatusEl.className = 'status info';
});

document.getElementById('btnLogout').addEventListener('click', async () => {
  await window.grabfind.logout();
  loadConfig();
  watchStatusEl.textContent = 'Beklemede...';
  watchStatusEl.className = 'status info';
});

document.getElementById('btnSelectFolder').addEventListener('click', async () => {
  const folder = await window.grabfind.selectFolder();
  if (folder) {
    pathEl.textContent = folder;
    const cfg = await window.grabfind.getConfig();
    if (cfg.isLoggedIn) window.grabfind.startWatching();
  }
});

window.grabfind.onAuthSuccess(() => {
  loadConfig();
  watchStatusEl.textContent = 'İzleme başlatıldı. Yeni ekran görüntüleri otomatik eklenecek.';
  watchStatusEl.className = 'status success';
});

window.grabfind.onWatchStarted((_, watchPath) => {
  pathEl.textContent = watchPath;
  watchStatusEl.textContent = 'İzleniyor: ' + watchPath;
  watchStatusEl.className = 'status success';
});

window.grabfind.onWatchStopped(() => {
  watchStatusEl.textContent = 'İzleme durduruldu.';
  watchStatusEl.className = 'status info';
});

window.grabfind.onUploadSuccess((_, title) => {
  lastUpload.classList.remove('hidden');
  lastUploadText.textContent = '"' + title + '" eklendi.';
  watchStatusEl.textContent = 'Son ekran görüntüsü eklendi: ' + title;
  watchStatusEl.className = 'status success';
});

window.grabfind.onUploadError((_, msg) => {
  watchStatusEl.textContent = 'Hata: ' + msg;
  watchStatusEl.className = 'status error';
});

loadConfig();
