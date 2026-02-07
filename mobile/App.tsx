import { useEffect, useState, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
  TextInput,
  ScrollView,
  Image,
  Modal,
  RefreshControl,
  FlatList,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useShareIntent } from "expo-share-intent";
import { createClient } from "@supabase/supabase-js";
import * as FileSystem from "expo-file-system/legacy";
import * as MediaLibrary from "expo-media-library";
import type { ScreenshotItem, BoardItem } from "./types";
import { LoginScreen } from "./screens/LoginScreen";
import { PinScreen } from "./screens/PinScreen";
import { useAuth } from "./hooks/useAuth";
import { SUPABASE_URL, SUPABASE_ANON_KEY, TOKEN_KEY, REFRESH_TOKEN_KEY, ONBOARDING_KEY, THEME_KEY, LANG_KEY } from "./lib/constants";

const TRANSLATIONS: Record<string, Record<string, string>> = {
  tr: {
    subtitle: "Ekran görüntülerini bul, etiketle, sakla",
    login: "Giriş Yap",
    signUp: "Kayıt Ol",
    email: "E-posta",
    password: "Şifre",
    passwordAgain: "Şifre (tekrar)",
    forgotPassword: "Şifremi unuttum",
    haveAccount: "Hesabınız yok mu? Kayıt ol",
    haveAccountLogin: "Zaten hesabınız var mı? Giriş yap",
    addScreenshot: "Ekran Görüntüsü Ekle",
    fromGallery: "Galeriden Seç",
    myScreenshots: "Ekran Görüntülerim",
    searchPlaceholder: "Başlık veya etiketle ara...",
    sortNew: "Yeni",
    sortOld: "Eski",
    all: "Tümü",
    newBoard: "+ Yeni pano",
    board: "+ Pano",
    export: "Yedekle",
    logout: "Çıkış",
    close: "Kapat",
    edit: "Düzenle",
    zoom: "Yakınlaştır",
    delete: "Sil",
    save: "Kaydet",
    cancel: "Vazgeç",
    title: "Başlık",
    tags: "Etiketler (virgülle ayırın)",
    newBoardTitle: "Yeni pano",
    editBoard: "Panoyu düzenle",
    color: "Renk",
    select: "Seç",
    cancelSelect: "İptal",
    moveToBoard: "Panoya taşı",
    appLocked: "Uygulama Kilitli",
    enterPin: "Devam etmek için PIN girin.",
    unlock: "Aç",
    setPin: "PIN belirleyin",
    firstTime: "İlk kez mi kullanıyorsunuz?",
    ok: "Tamam",
    theme: "Tema",
    lang: "Dil",
    selectedCount: "seçili",
    retry: "Tekrar dene",
    confirmDeleteSelected: "Seçilenleri silmek istediğinize emin misiniz?",
    moveToBoardTitle: "Panoya taşı",
    chooseBoard: "Pano seçin",
    confirmDeleteOne: "Bu görüntüyü silmek istiyor musunuz?",
    deleteBoardConfirm: "Görseller varsayılan panoya taşınır. Silinsin mi?",
    emptyList: "Henüz görüntü yok. Paylaş veya galeriden ekleyin.",
    emptySearch: "Arama veya pano filtresine uyan görüntü yok.",
    titleAndTags: "Başlık ve etiketler",
    boardNamePlaceholder: "Pano adı",
    pinHint: "4-6 hane. Uygulama açılışında istenecek.",
    galleryModalTitle: "Pano ve başlık seçin",
    galleryHint: "görsel eklenecek. Başlık isteğe bağlı.",
    titleOptional: "Başlık (isteğe bağlı)",
    add: "Ekle",
    create: "Oluştur",
    newBoardPlaceholder: "Pano adı (örn. İş, Kişisel)",
    loginRequired: "Giriş Gerekli",
    loginRequiredMessage: "Yükleme için uygulama içinde giriş yapın, sonra tekrar paylaşın.",
    added: "Eklendi!",
    error: "Hata",
    permissionRequired: "İzin gerekli",
    permissionMessage: "Galeri erişimi için izin verin.",
    boardNameRequired: "Pano adı gerekli",
    boardNameRequiredMessage: "Lütfen bir pano adı yazın.",
    deleteFailed: "Silinemedi.",
    deleteSelectedFailed: "Seçilenler silinemedi.",
    moveFailed: "Taşınamadı.",
    atLeastOneBoard: "En az bir pano kalmalı.",
    exportNoImages: "Dışa aktarılacak görsel yok.",
    shareFailed: "Paylaşım başarısız.",
    wrongPin: "Hatalı PIN",
    tryAgain: "Tekrar deneyin.",
    pinMinLength: "PIN en az 4 hane olmalı.",
    emailRequired: "E-posta gerekli",
    resetEmailMessage: "Şifre sıfırlama linki için e-posta adresinizi girin.",
    passwordsDontMatch: "Şifreler eşleşmiyor.",
    signUpSuccess: "Kayıt başarılı. E-postanıza gelen doğrulama linkine tıklayın, sonra giriş yapın.",
    connected: "✓ Bağlı",
    supabaseNotConfigured: "Supabase yapılandırılmamış. .env dosyasında EXPO_PUBLIC_SUPABASE_URL ve EXPO_PUBLIC_SUPABASE_ANON_KEY ekleyin.",
  },
  en: {
    subtitle: "Find, tag, and save screenshots",
    login: "Sign In",
    signUp: "Sign Up",
    email: "Email",
    password: "Password",
    passwordAgain: "Password (again)",
    forgotPassword: "Forgot password",
    haveAccount: "Don't have an account? Sign up",
    haveAccountLogin: "Already have an account? Sign in",
    addScreenshot: "Add Screenshot",
    fromGallery: "Pick from Gallery",
    myScreenshots: "My Screenshots",
    searchPlaceholder: "Search by title or tag...",
    sortNew: "Newest",
    sortOld: "Oldest",
    all: "All",
    newBoard: "+ New board",
    board: "+ Board",
    export: "Export",
    logout: "Logout",
    close: "Close",
    edit: "Edit",
    zoom: "Zoom",
    delete: "Delete",
    save: "Save",
    cancel: "Cancel",
    title: "Title",
    tags: "Tags (comma separated)",
    newBoardTitle: "New board",
    editBoard: "Edit board",
    color: "Color",
    select: "Select",
    cancelSelect: "Cancel",
    moveToBoard: "Move to board",
    appLocked: "App Locked",
    enterPin: "Enter PIN to continue.",
    unlock: "Unlock",
    setPin: "Set PIN",
    firstTime: "First time here?",
    ok: "OK",
    theme: "Theme",
    lang: "Language",
    selectedCount: "selected",
    retry: "Retry",
    confirmDeleteSelected: "Are you sure you want to delete the selected items?",
    moveToBoardTitle: "Move to board",
    chooseBoard: "Choose board",
    confirmDeleteOne: "Do you want to delete this image?",
    deleteBoardConfirm: "Images will move to the default board. Delete?",
    emptyList: "No images yet. Share or add from gallery.",
    emptySearch: "No images match the search or board filter.",
    titleAndTags: "Title and tags",
    boardNamePlaceholder: "Board name",
    pinHint: "4-6 digits. Required on app launch.",
    galleryModalTitle: "Choose board and title",
    galleryHint: "image(s) will be added. Title optional.",
    titleOptional: "Title (optional)",
    add: "Add",
    create: "Create",
    newBoardPlaceholder: "Board name (e.g. Work, Personal)",
    loginRequired: "Login Required",
    loginRequiredMessage: "Sign in inside the app to upload, then share again.",
    added: "Added!",
    error: "Error",
    permissionRequired: "Permission required",
    permissionMessage: "Grant access for gallery.",
    boardNameRequired: "Board name required",
    boardNameRequiredMessage: "Please enter a board name.",
    deleteFailed: "Could not delete.",
    deleteSelectedFailed: "Could not delete selected.",
    moveFailed: "Could not move.",
    atLeastOneBoard: "At least one board must remain.",
    exportNoImages: "No images to export.",
    shareFailed: "Share failed.",
    wrongPin: "Wrong PIN",
    tryAgain: "Try again.",
    pinMinLength: "PIN must be at least 4 digits.",
    emailRequired: "Email required",
    resetEmailMessage: "Enter your email for the password reset link.",
    passwordsDontMatch: "Passwords do not match.",
    signUpSuccess: "Sign-up successful. Click the verification link in your email, then sign in.",
    connected: "✓ Connected",
    supabaseNotConfigured: "Supabase not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env",
  },
};

const DARK_PALETTE = { bg: "#18181b", card: "#27272a", input: "#3f3f46", text: "#fff", textMuted: "#a1a1aa", border: "#3f3f46" };
const LIGHT_PALETTE = { bg: "#f4f4f5", card: "#fff", input: "#e4e4e7", text: "#18181b", textMuted: "#52525b", border: "#d4d4d8" };

function getScreenshotsKey(userId: string) {
  return "grabfind_screenshots_" + userId;
}
function getBoardsKey(userId: string) {
  return "grabfind_boards_" + userId;
}

const SCREENSHOTS_DIR = (FileSystem.documentDirectory ?? "") + "screenshots/";

function randomUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const BOARD_COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];
const GRID_GAP = 8;
const MIN_CONTENT_PADDING = 12;
const MAX_CONTENT_PADDING = 24;

export default function App() {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const contentPadding = Math.max(MIN_CONTENT_PADDING, Math.min(MAX_CONTENT_PADDING, Math.round(winWidth * 0.05)));
  const availableWidth = winWidth - insets.left - insets.right - contentPadding * 2;
  const gridSize = Math.floor((availableWidth - GRID_GAP) / 2);
  const modalSafePadding = useMemo(
    () => ({
      paddingTop: Math.max(24, insets.top),
      paddingBottom: Math.max(24, insets.bottom),
      paddingLeft: Math.max(24, insets.left),
      paddingRight: Math.max(24, insets.right),
    }),
    [insets.top, insets.bottom, insets.left, insets.right]
  );

  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntent({
    disabled: !SUPABASE_URL || !SUPABASE_ANON_KEY,
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [screenshots, setScreenshots] = useState<ScreenshotItem[]>([]);
  const [boards, setBoards] = useState<BoardItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalScreenshot, setModalScreenshot] = useState<ScreenshotItem | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [lastBoardIdForUpload, setLastBoardIdForUpload] = useState<string | null>(null);
  const [pendingGalleryUris, setPendingGalleryUris] = useState<string[] | null>(null);
  const [galleryUploadTitle, setGalleryUploadTitle] = useState("");
  const [showCreateBoardModal, setShowCreateBoardModal] = useState(false);
  const [newBoardName, setNewBoardName] = useState("");
  const [newBoardColor, setNewBoardColor] = useState(BOARD_COLORS[0]);
  const [creatingBoard, setCreatingBoard] = useState(false);
  const [editModalScreenshot, setEditModalScreenshot] = useState<ScreenshotItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editTags, setEditTags] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "az" | "za">("newest");
  const [showZoomModal, setShowZoomModal] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [showPinLock, setShowPinLock] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [showSetPinModal, setShowSetPinModal] = useState(false);
  const [setPinValue, setSetPinValue] = useState("");
  const [editingBoard, setEditingBoard] = useState<BoardItem | null>(null);
  const [editBoardName, setEditBoardName] = useState("");
  const [editBoardColor, setEditBoardColor] = useState(BOARD_COLORS[0]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [lang, setLang] = useState<"tr" | "en">("tr");

  const palette = theme === "light" ? LIGHT_PALETTE : DARK_PALETTE;
  const t = (key: string) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.tr[key] ?? key;
  const auth = useAuth(supabase, { setMessage, t, lang });

  useEffect(() => {
    (async () => {
      const savedTheme = await AsyncStorage.getItem(THEME_KEY);
      const savedLang = await AsyncStorage.getItem(LANG_KEY);
      if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
      if (savedLang === "tr" || savedLang === "en") setLang(savedLang);
    })();
  }, []);

  useEffect(() => {
    const sub = Linking.addEventListener("url", (e) => {
      const url = e.url;
      if (url.startsWith("grabfind://auth")) {
        const u = new URL(url);
        const params = u.searchParams;
        const token = params.get("access_token");
        const refresh = params.get("refresh_token");
        if (token) {
          auth.setAccessToken(token);
          AsyncStorage.setItem(TOKEN_KEY, token);
        }
      }
    });
    return () => sub.remove();
  }, [auth]);

  useEffect(() => {
    if (hasShareIntent && shareIntent?.files?.length) {
      handleShareIntent();
    }
  }, [hasShareIntent, shareIntent]);

  async function handleShareIntent() {
    if (!shareIntent?.files?.length) return;
    const user = await auth.getAuthUser();
    if (!user) {
      Alert.alert(t("loginRequired"), t("loginRequiredMessage"), [{ text: t("ok") }]);
      resetShareIntent();
      return;
    }
    setLoading(true);
    try {
      for (const file of shareIntent.files) {
        if (file.mimeType?.startsWith("image/")) {
          await saveScreenshotLocally(file.path, user.id, lastBoardIdForUpload, lang === "tr" ? "Ekran Görüntüsü" : "Screenshot");
        }
      }
      setMessage(t("added"));
      resetShareIntent();
      await loadScreenshots();
    } catch (e: unknown) {
      Alert.alert(t("error"), (e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function pickFromGallery() {
    if (!auth.accessToken) {
      Alert.alert(t("loginRequired"), t("loginRequiredMessage"), [{ text: t("ok") }]);
      return;
    }

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(t("permissionRequired"), t("permissionMessage"));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
    });

    if (result.canceled || !result.assets?.length) return;

    setGalleryUploadTitle("");
    setPendingGalleryUris(result.assets.map((a) => a.uri));
  }

  async function confirmGalleryUpload() {
    if (!pendingGalleryUris?.length || !auth.accessToken) return;
    const user = await auth.getAuthUser();
    if (!user) return;
    const uris = [...pendingGalleryUris];
    const title = galleryUploadTitle.trim() || "Ekran Görüntüsü";
    const boardId = lastBoardIdForUpload;
    setPendingGalleryUris(null);
    setGalleryUploadTitle("");
    setLoading(true);
    try {
      for (const uri of uris) {
        await saveScreenshotLocally(uri, user.id, boardId, title);
      }
      setMessage("Eklendi!");
      await loadScreenshots();
    } catch (e: unknown) {
      Alert.alert(t("error"), (e as Error).message);
      setPendingGalleryUris(uris);
    } finally {
      setLoading(false);
    }
  }

  async function ensureScreenshotsDir() {
    const info = await FileSystem.getInfoAsync(SCREENSHOTS_DIR);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(SCREENSHOTS_DIR, { intermediates: true });
    }
  }

  async function saveScreenshotLocally(
    fileUri: string,
    userId: string,
    boardId: string | null,
    title: string
  ) {
    await ensureScreenshotsDir();
    let bid: string | null = boardId ?? (await loadBoardsForUser(userId))[0]?.id ?? null;
    if (!bid) {
      const newBoard = await createDefaultBoardIfNeeded(userId);
      bid = newBoard?.id ?? null;
    }
    if (!bid) return;
    const id = randomUUID();
    const ext = ".png";
    const destPath = SCREENSHOTS_DIR + id + ext;
    await FileSystem.copyAsync({ from: fileUri, to: destPath });
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status === "granted") {
        const uri = destPath.startsWith("file://") ? destPath : "file://" + destPath;
        await MediaLibrary.saveToLibraryAsync(uri);
      }
    } catch (_) {}
    const item: ScreenshotItem = {
      id,
      image_url: destPath,
      title: title?.trim() || "Ekran Görüntüsü",
      board_id: bid,
      tags: [],
      created_at: Date.now(),
    };
    const key = getScreenshotsKey(userId);
    const raw = await AsyncStorage.getItem(key);
    const list = raw ? (JSON.parse(raw) as ScreenshotItem[]) : [];
    list.unshift(item);
    await AsyncStorage.setItem(key, JSON.stringify(list));
    setScreenshots((prev) => [item, ...prev]);
  }

  async function loadBoardsForUser(userId: string): Promise<BoardItem[]> {
    const raw = await AsyncStorage.getItem(getBoardsKey(userId));
    if (raw) {
      try {
        return JSON.parse(raw) as BoardItem[];
      } catch (_) {}
    }
    return [];
  }

  async function createDefaultBoardIfNeeded(userId: string): Promise<BoardItem | null> {
    const list = await loadBoardsForUser(userId);
    if (list.length > 0) return list[0];
    const board: BoardItem = { id: randomUUID(), name: "Genel", color: "#22c55e" };
    list.push(board);
    await AsyncStorage.setItem(getBoardsKey(userId), JSON.stringify(list));
    setBoards(list);
    setLastBoardIdForUpload(board.id);
    return board;
  }

  async function loadBoards() {
    const user = await auth.getAuthUser();
    if (!user) return;
    let list = await loadBoardsForUser(user.id);
    if (list.length === 0) {
      await createDefaultBoardIfNeeded(user.id);
      list = await loadBoardsForUser(user.id);
    }
    setBoards(list);
    if (list.length && !lastBoardIdForUpload) setLastBoardIdForUpload(list[0].id);
  }

  async function createBoard() {
    const name = newBoardName.trim();
    if (!name) {
      Alert.alert(t("boardNameRequired"), t("boardNameRequiredMessage"));
      return;
    }
    const user = await auth.getAuthUser();
    if (!user) return;
    setCreatingBoard(true);
    try {
      const board: BoardItem = { id: randomUUID(), name, color: newBoardColor };
      const list = await loadBoardsForUser(user.id);
      list.push(board);
      await AsyncStorage.setItem(getBoardsKey(user.id), JSON.stringify(list));
      setBoards(list);
      setLastBoardIdForUpload(board.id);
      setShowCreateBoardModal(false);
      setNewBoardName("");
      setNewBoardColor(BOARD_COLORS[0]);
      setMessage("Pano oluşturuldu");
    } catch (e: unknown) {
      Alert.alert(t("error"), (e as Error).message);
    } finally {
      setCreatingBoard(false);
    }
  }

  async function loadScreenshots(showRefreshing = false) {
    if (!auth.accessToken) return;
    const user = await auth.getAuthUser();
    if (!user) {
      setLoadingList(false);
      setRefreshing(false);
      return;
    }
    if (showRefreshing) setRefreshing(true);
    else setLoadingList(true);
    setListError(null);
    try {
      const key = getScreenshotsKey(user.id);
      const raw = await AsyncStorage.getItem(key);
      let list = raw ? (JSON.parse(raw) as ScreenshotItem[]) : [];
      let needsSave = false;
      const now = Date.now();
      list = list.map((s, i) => {
        if (s.created_at == null) {
          needsSave = true;
          return { ...s, created_at: now - (list.length - 1 - i) * 1000 };
        }
        return s;
      });
      if (needsSave && list.length > 0) await AsyncStorage.setItem(key, JSON.stringify(list));
      setScreenshots(list);
      await loadBoards();
    } catch (e) {
      setListError("Liste yüklenemedi. Tekrar deneyin.");
    } finally {
      setLoadingList(false);
      setRefreshing(false);
    }
  }

  async function onRefresh() {
    await loadScreenshots(true);
  }

  async function deleteScreenshot(id: string) {
    const user = await auth.getAuthUser();
    if (!user) return;
    try {
      const item = screenshots.find((s) => s.id === id);
      if (item?.image_url) {
        try {
          await FileSystem.deleteAsync(item.image_url, { idempotent: true });
        } catch (_) {}
      }
      setScreenshots((prev) => prev.filter((s) => s.id !== id));
      setModalScreenshot(null);
      const key = getScreenshotsKey(user.id);
      const raw = await AsyncStorage.getItem(key);
      if (raw) {
        const arr = (JSON.parse(raw) as ScreenshotItem[]).filter((s) => s.id !== id);
        await AsyncStorage.setItem(key, JSON.stringify(arr));
      }
    } catch (_) {
      Alert.alert(t("error"), t("deleteFailed"));
    }
  }

  async function deleteSelectedScreenshots() {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    const user = await auth.getAuthUser();
    if (!user) return;
    const idSet = new Set(ids);
    try {
      for (const s of screenshots) {
        if (idSet.has(s.id) && s.image_url) {
          try {
            await FileSystem.deleteAsync(s.image_url, { idempotent: true });
          } catch (_) {}
        }
      }
      setScreenshots((prev) => prev.filter((s) => !idSet.has(s.id)));
      setSelectedIds(new Set());
      setSelectionMode(false);
      const key = getScreenshotsKey(user.id);
      const raw = await AsyncStorage.getItem(key);
      if (raw) {
        const arr = (JSON.parse(raw) as ScreenshotItem[]).filter((s) => !idSet.has(s.id));
        await AsyncStorage.setItem(key, JSON.stringify(arr));
      }
    } catch (_) {
      Alert.alert(t("error"), t("deleteSelectedFailed"));
    }
  }

  async function moveSelectedToBoard(boardId: string) {
    if (selectedIds.size === 0) return;
    const user = await auth.getAuthUser();
    if (!user) return;
    try {
      const key = getScreenshotsKey(user.id);
      const raw = await AsyncStorage.getItem(key);
      const list = raw ? (JSON.parse(raw) as ScreenshotItem[]) : [];
      const updated = list.map((s) =>
        selectedIds.has(s.id) ? { ...s, board_id: boardId } : s
      );
      await AsyncStorage.setItem(key, JSON.stringify(updated));
      setScreenshots(updated);
      setSelectedIds(new Set());
      setSelectionMode(false);
    } catch (_) {
      Alert.alert(t("error"), t("moveFailed"));
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function updateScreenshotMetadata(id: string, title: string, tags: string[]) {
    const user = await auth.getAuthUser();
    if (!user) return;
    const key = getScreenshotsKey(user.id);
    const raw = await AsyncStorage.getItem(key);
    const list = raw ? (JSON.parse(raw) as ScreenshotItem[]) : [];
    const updated = list.map((s) =>
      s.id === id ? { ...s, title: title.trim() || s.title, tags } : s
    );
    await AsyncStorage.setItem(key, JSON.stringify(updated));
    setScreenshots(updated);
    setModalScreenshot((prev) => (prev?.id === id ? { ...prev, title: title.trim() || prev.title, tags } : prev));
    setEditModalScreenshot(null);
  }

  async function updateBoard(boardId: string, name: string, color: string) {
    if (!name.trim()) {
      Alert.alert(t("boardNameRequired"));
      return;
    }
    const user = await auth.getAuthUser();
    if (!user) return;
    const list = await loadBoardsForUser(user.id);
    const updated = list.map((b) => (b.id === boardId ? { ...b, name: name.trim(), color } : b));
    await AsyncStorage.setItem(getBoardsKey(user.id), JSON.stringify(updated));
    setBoards(updated);
    setEditingBoard(null);
    setMessage("Pano güncellendi");
  }

  async function deleteBoard(boardId: string) {
    const user = await auth.getAuthUser();
    if (!user) return;
    const list = await loadBoardsForUser(user.id);
    if (list.length <= 1) {
      Alert.alert(t("atLeastOneBoard"));
      return;
    }
    const firstId = list.find((b) => b.id !== boardId)?.id;
    if (!firstId) return;
    const key = getScreenshotsKey(user.id);
    const raw = await AsyncStorage.getItem(key);
    const screens = raw ? (JSON.parse(raw) as ScreenshotItem[]) : [];
    const updated = screens.map((s) => (s.board_id === boardId ? { ...s, board_id: firstId } : s));
    await AsyncStorage.setItem(key, JSON.stringify(updated));
    setScreenshots(updated);
    const newBoards = list.filter((b) => b.id !== boardId);
    await AsyncStorage.setItem(getBoardsKey(user.id), JSON.stringify(newBoards));
    setBoards(newBoards);
    setEditingBoard(null);
    setLastBoardIdForUpload(lastBoardIdForUpload === boardId ? firstId : lastBoardIdForUpload);
    setSelectedBoardId(selectedBoardId === boardId ? null : selectedBoardId);
    setMessage("Pano silindi");
  }

  async function exportScreenshots() {
    const user = await auth.getAuthUser();
    if (!user) return;
    if (screenshots.length === 0) {
      Alert.alert(t("export"), t("exportNoImages"));
      return;
    }
    try {
      const { Share } = await import("react-native");
      const urls = screenshots.map((s) => s.image_url).filter(Boolean);
      if (urls.length === 0) return;
      if (urls.length === 1) {
        await Share.share({ url: urls[0], message: lang === "tr" ? "GrabFind görseli" : "GrabFind image" });
      } else {
        try {
          await Share.share({ url: urls[0], message: `GrabFind - ${urls.length} ${lang === "tr" ? "görsel" : "images"}` });
        } catch (_) {
          await Share.share({ url: urls[0], message: `GrabFind - ${urls.length} ${lang === "tr" ? "görsel (ilk görsel paylaşıldı)" : "images (first shared)"}` });
        }
      }
    } catch (e) {
      Alert.alert(t("error"), t("shareFailed"));
    }
  }

  const PIN_KEY = "grabfind_pin_hash";
  const PIN_ENABLED_KEY = "grabfind_pin_enabled";

  async function checkPinLock() {
    const enabled = await AsyncStorage.getItem(PIN_ENABLED_KEY);
    if (enabled !== "1") {
      setPinUnlocked(true);
      return;
    }
    setShowPinLock(true);
  }

  function pinHash(pin: string): string {
    let h = 0;
    for (let i = 0; i < pin.length; i++) h = ((h << 5) - h) + pin.charCodeAt(i) | 0;
    return "pin_" + Math.abs(h).toString(36);
  }

  function verifyPin(input: string) {
    const hash = pinHash(input);
    AsyncStorage.getItem(PIN_KEY).then((stored) => {
      if (stored === hash) {
        setPinUnlocked(true);
        setShowPinLock(false);
        setPinInput("");
      } else {
        Alert.alert(t("wrongPin"), t("tryAgain"));
      }
    });
  }

  async function saveNewPin(pin: string) {
    if (pin.length < 4) {
      Alert.alert(t("pinMinLength"));
      return;
    }
    await AsyncStorage.setItem(PIN_KEY, pinHash(pin));
    await AsyncStorage.setItem(PIN_ENABLED_KEY, "1");
    setShowSetPinModal(false);
    setSetPinValue("");
    setMessage("PIN ayarlandı");
  }

  useEffect(() => {
    if (auth.accessToken && auth.tokenLoaded) loadScreenshots();
  }, [auth.accessToken, auth.tokenLoaded]);

  useEffect(() => {
    if (auth.accessToken && auth.tokenLoaded && !pinUnlocked) checkPinLock();
  }, [auth.accessToken, auth.tokenLoaded, pinUnlocked]);

  useEffect(() => {
    if (!auth.accessToken || !pinUnlocked || !auth.tokenLoaded) return;
    (async () => {
      const done = await AsyncStorage.getItem(ONBOARDING_KEY);
      if (done !== "1") setShowOnboarding(true);
    })();
  }, [auth.accessToken, pinUnlocked, auth.tokenLoaded]);

  const filteredScreenshots = useMemo(() => {
    let list = screenshots;
    if (selectedBoardId) list = list.filter((s) => s.board_id === selectedBoardId);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter((s) => s.title?.toLowerCase().includes(q) || (s.tags ?? []).some((t) => t.toLowerCase().includes(q)));
    }
    const sorted = [...list];
    if (sortBy === "newest") sorted.sort((a, b) => (b.created_at ?? 0) - (a.created_at ?? 0));
    else if (sortBy === "oldest") sorted.sort((a, b) => (a.created_at ?? 0) - (b.created_at ?? 0));
    else if (sortBy === "az") sorted.sort((a, b) => (a.title ?? "").localeCompare(b.title ?? "", "tr"));
    else if (sortBy === "za") sorted.sort((a, b) => (b.title ?? "").localeCompare(a.title ?? "", "tr"));
    return sorted;
  }, [screenshots, selectedBoardId, searchQuery, sortBy]);

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return (
      <SafeAreaView style={[styles.container, styles.containerSafe]}>
        <Text style={styles.title}>GrabFind</Text>
        <Text style={styles.error}>
          Supabase yapılandırılmamış. .env dosyasında EXPO_PUBLIC_SUPABASE_URL ve EXPO_PUBLIC_SUPABASE_ANON_KEY ekleyin.
        </Text>
        <StatusBar style="light" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, styles.containerSafe, { backgroundColor: palette.bg }]} edges={["top", "left", "right", "bottom"]}>
      <View style={[styles.inner, { paddingHorizontal: contentPadding }]}>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <Text style={[styles.title, { color: palette.text }]}>GrabFind</Text>
      <Text style={[styles.subtitle, { color: palette.textMuted }]}>{t("subtitle")}</Text>

      {!auth.accessToken ? (
        <View style={styles.centeredCard}>
        <LoginScreen
          styles={styles}
          palette={palette}
          theme={theme}
          lang={lang}
          t={t}
          email={auth.email}
          setEmail={(v) => { auth.setEmail(v); auth.setLoginError(""); }}
          password={auth.password}
          setPassword={(v) => { auth.setPassword(v); auth.setLoginError(""); }}
          passwordConfirm={auth.passwordConfirm}
          setPasswordConfirm={(v) => { auth.setPasswordConfirm(v); auth.setLoginError(""); }}
          isSignUp={auth.isSignUp}
          loading={auth.loading}
          loginError={auth.loginError}
          onLogin={auth.handleLogin}
          onSignUp={auth.handleSignUp}
          onResetPassword={auth.handleResetPassword}
          onToggleMode={() => { auth.setIsSignUp(!auth.isSignUp); auth.setLoginError(""); setMessage(""); auth.setResetPasswordSent(false); }}
        />
        </View>
      ) : !pinUnlocked ? (
        <View style={styles.centeredCard}>
        <PinScreen
          styles={styles}
          palette={palette}
          t={t}
          pinInput={pinInput}
          setPinInput={setPinInput}
          onUnlock={() => verifyPin(pinInput)}
        />
        </View>
      ) : (
        <View style={styles.scrollContent}>
          <FlatList
            data={filteredScreenshots}
            keyExtractor={(item) => item.id}
            numColumns={2}
            key="grid"
            onRefresh={onRefresh}
            refreshing={refreshing}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10b981" />}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={styles.gridRow}
            initialNumToRender={12}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews
            ListHeaderComponent={
              <View>
                {showOnboarding && (
                  <View style={[styles.onboardingCard, { backgroundColor: palette.card, borderColor: "#10b981" }]}>
                    <Text style={[styles.cardTitle, { color: palette.text }]}>{t("firstTime")}</Text>
                    <Text style={[styles.cardText, { color: palette.textMuted }]}>
                      {lang === "tr" ? "Ekran görüntüsü aldıktan sonra Paylaş'a basıp GrabFind'ı seçin — görsel doğrudan buraya eklenir. Galeriden de ekleyebilirsiniz. Görseller yalnızca bu cihazda saklanır." : "After taking a screenshot, tap Share and choose GrabFind — the image is added here. You can also add from the gallery. Images are stored only on this device."}
                    </Text>
                    <TouchableOpacity
                      style={styles.btn}
                      onPress={async () => {
                        await AsyncStorage.setItem(ONBOARDING_KEY, "1");
                        setShowOnboarding(false);
                      }}
                    >
                      <Text style={styles.btnText}>{t("ok")}</Text>
                    </TouchableOpacity>
                  </View>
                )}
                <View style={[styles.badge, { backgroundColor: theme === "dark" ? "#064e3b" : "#d1fae5" }]}>
                  <Text style={[styles.badgeText, { color: theme === "dark" ? "#34d399" : "#059669" }]}>{t("connected")}</Text>
                </View>
                <View style={styles.headerButtons}>
                  <TouchableOpacity style={[styles.btnSmall, styles.btnSecondary, { borderColor: palette.border }]} onPress={exportScreenshots} accessibilityLabel={t("export")} accessibilityHint={lang === "tr" ? "Tüm görselleri dışa aktar" : "Export all images"} accessibilityRole="button">
                    <Text style={[styles.btnSecondaryText, { color: palette.textMuted }]}>{t("export")}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btnSmall, styles.btnSecondary, { borderColor: palette.border }]}
                    onPress={() => setTheme((prev) => { const next = prev === "dark" ? "light" : "dark"; AsyncStorage.setItem(THEME_KEY, next); return next; })}
                    accessibilityLabel={t("theme")}
                    accessibilityHint={theme === "dark" ? (lang === "tr" ? "Açık temaya geç" : "Switch to light theme") : (lang === "tr" ? "Koyu temaya geç" : "Switch to dark theme")}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.btnSecondaryText, { color: palette.textMuted }]}>{theme === "dark" ? "☀" : "🌙"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btnSmall, styles.btnSecondary, { borderColor: palette.border }]}
                    onPress={() => setLang((prev) => { const next = prev === "tr" ? "en" : "tr"; AsyncStorage.setItem(LANG_KEY, next); return next; })}
                    accessibilityLabel={t("lang")}
                    accessibilityHint={lang === "tr" ? "Dili İngilizce yap" : "Switch to Turkish"}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.btnSecondaryText, { color: palette.textMuted }]}>{lang === "tr" ? "EN" : "TR"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btnSmall, styles.btnSecondary, { borderColor: palette.border }]}
                    onPress={() => Alert.alert(lang === "tr" ? "Uygulama kilidi" : "App lock", lang === "tr" ? "PIN ile kilitlemek ister misiniz?" : "Set or remove PIN?", [
                      { text: t("cancel") },
                      { text: lang === "tr" ? "PIN Aç" : "Set PIN", onPress: () => { setSetPinValue(""); setShowSetPinModal(true); } },
                      { text: lang === "tr" ? "PIN Kapat" : "Remove PIN", onPress: async () => { await AsyncStorage.removeItem(PIN_ENABLED_KEY); await AsyncStorage.removeItem(PIN_KEY); setMessage(lang === "tr" ? "PIN kapatıldı" : "PIN disabled"); } },
                    ])}
                  >
                    <Text style={[styles.btnSecondaryText, { color: palette.textMuted }]}>PIN</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btnSmall, styles.btnSecondary]}
                    onPress={async () => {
                      await auth.logout();
                      setPinUnlocked(false);
                    }}
                  >
                    <Text style={[styles.btnSecondaryText, { color: palette.textMuted }]}>{t("logout")}</Text>
                  </TouchableOpacity>
                </View>

                <View style={[styles.card, { backgroundColor: palette.card }]}>
            <Text style={[styles.cardTitle, { color: palette.text }]}>{t("addScreenshot")}</Text>
            <Text style={[styles.cardText, { color: palette.textMuted }]}>
              {lang === "tr" ? "Ekran görüntüsü aldıktan sonra Paylaş'a basıp GrabFind'ı seçin — görsel hem buraya hem galeriye eklenir. Galeriden de seçebilirsiniz." : "After a screenshot, tap Share and choose GrabFind — the image is added here and saved to your gallery. You can also pick from gallery."}
            </Text>
            <Text style={[styles.privacyNote, { color: palette.textMuted }]}>
              {lang === "tr" ? "Görseller yalnızca bu cihazda saklanır; sunucuya yüklenmez. Sunucuda sadece giriş bilgileriniz (şifreler şifreli) tutulur." : "Images are stored only on this device; they are not uploaded. Only your login data (passwords hashed) is on the server."}
            </Text>
            <View style={styles.boardPickerRow}>
              <Text style={[styles.boardPickerLabel, { color: palette.textMuted }]}>{lang === "tr" ? "Pano:" : "Board:"}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.boardTabs} nestedScrollEnabled>
                {boards.map((b) => (
                  <TouchableOpacity
                    key={b.id}
                    style={[styles.boardChip, lastBoardIdForUpload === b.id && styles.boardChipActive]}
                    onPress={() => setLastBoardIdForUpload(b.id)}
                    onLongPress={() => { setEditingBoard(b); setEditBoardName(b.name); setEditBoardColor(b.color || "#22c55e"); }}
                  >
                    <View style={[styles.boardDot, { backgroundColor: b.color || "#22c55e" }]} />
                    <Text style={[styles.boardChipText, { color: palette.text }]}>{b.name}</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity style={styles.boardChipAdd} onPress={() => setShowCreateBoardModal(true)}>
                  <Text style={styles.boardChipAddText}>{t("newBoard")}</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
            <TouchableOpacity
              style={[styles.btn, loading && styles.btnDisabled]}
              onPress={pickFromGallery}
              disabled={loading}
              accessibilityLabel={t("fromGallery")}
              accessibilityHint={lang === "tr" ? "Galeriden görsel seçin" : "Pick image from gallery"}
              accessibilityRole="button"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>{t("fromGallery")}</Text>
              )}
            </TouchableOpacity>
                </View>

                <View style={styles.listSection}>
                  <View style={styles.listHeader}>
              <Text style={[styles.listTitle, { color: palette.text }]}>{t("myScreenshots")}</Text>
              <TouchableOpacity onPress={() => { setSelectionMode((m) => !m); if (selectionMode) setSelectedIds(new Set()); }} style={styles.selectionToggle} accessibilityLabel={selectionMode ? t("cancelSelect") : t("select")} accessibilityRole="button" accessibilityHint={lang === "tr" ? "Çoklu seçim için görsellere tıklayın" : "Tap images to select multiple"} accessibilityState={{ selected: selectionMode }}>
                <Text style={[styles.linkText, { color: theme === "dark" ? "#10b981" : "#059669" }]}>{selectionMode ? t("cancelSelect") : t("select")}</Text>
              </TouchableOpacity>
            </View>
                  {listError && (
                    <View style={styles.errorRow}>
                      <Text style={styles.listErrorText}>{listError}</Text>
                      <TouchableOpacity onPress={() => loadScreenshots()} style={styles.retryBtn}>
                        <Text style={styles.retryBtnText}>{t("retry")}</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  <TextInput
              style={[styles.searchInput, { backgroundColor: palette.input, color: palette.text }]}
              placeholder={t("searchPlaceholder")}
              placeholderTextColor={palette.textMuted}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    accessibilityLabel={t("searchPlaceholder")}
                    accessibilityHint={lang === "tr" ? "Başlık veya etiketle ara" : "Search by title or tag"}
                  />
                  <Text style={[styles.searchHint, { color: palette.textMuted }]}>{lang === "tr" ? "Verdiğiniz isim veya etiketle panoda hızlıca bulun" : "Search quickly by title or tag"}</Text>
                  <View style={styles.sortRow}>
                    <Text style={[styles.boardPickerLabel, { color: palette.textMuted }]}>{lang === "tr" ? "Sıra:" : "Sort:"}</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterTabs} nestedScrollEnabled>
                      {(["newest", "oldest", "az", "za"] as const).map((s) => (
                        <TouchableOpacity key={s} style={[styles.filterChip, sortBy === s && styles.filterChipActive]} onPress={() => setSortBy(s)}>
                          <Text style={[styles.filterChipText, { color: palette.text }]}>{s === "newest" ? t("sortNew") : s === "oldest" ? t("sortOld") : s === "az" ? "A-Z" : "Z-A"}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                  {boards.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterTabs} nestedScrollEnabled>
                <TouchableOpacity
                  style={[styles.filterChip, !selectedBoardId && styles.filterChipActive]}
                  onPress={() => setSelectedBoardId(null)}
                >
                  <Text style={[styles.filterChipText, { color: palette.text }]}>{t("all")}</Text>
                </TouchableOpacity>
                {boards.map((b) => (
                  <TouchableOpacity
                    key={b.id}
                    style={[styles.filterChip, selectedBoardId === b.id && styles.filterChipActive]}
                    onPress={() => setSelectedBoardId(selectedBoardId === b.id ? null : b.id)}
                    onLongPress={() => { setEditingBoard(b); setEditBoardName(b.name); setEditBoardColor(b.color || "#22c55e"); }}
                  >
                    <View style={[styles.boardDot, { backgroundColor: b.color || "#22c55e" }]} />
                    <Text style={[styles.filterChipText, { color: palette.text }]}>{b.name}</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity style={styles.filterChipAdd} onPress={() => setShowCreateBoardModal(true)}>
                  <Text style={styles.filterChipAddText}>{t("board")}</Text>
                </TouchableOpacity>
                    </ScrollView>
                  )}
                  {selectionMode && selectedIds.size > 0 && (
                    <View style={[styles.bulkBar, { backgroundColor: palette.card, borderColor: palette.border }]}>
                <Text style={[styles.bulkText, { color: palette.text }]}>{selectedIds.size} {t("selectedCount")}</Text>
                <TouchableOpacity onPress={() => Alert.alert(t("delete"), t("confirmDeleteSelected"), [{ text: t("cancel") }, { text: t("delete"), style: "destructive", onPress: deleteSelectedScreenshots }])} style={styles.bulkBtn}>
                  <Text style={styles.bulkBtnText}>{t("delete")}</Text>
                </TouchableOpacity>
                {boards.length > 0 && (
                  <TouchableOpacity onPress={() => Alert.alert(t("moveToBoard"), t("chooseBoard"), [...boards.map((b) => ({ text: b.name, onPress: () => moveSelectedToBoard(b.id) })), { text: t("cancel") }])} style={styles.bulkBtn}>
                    <Text style={styles.bulkBtnText}>{lang === "tr" ? "Taşı" : "Move"}</Text>
                  </TouchableOpacity>
                )}
                  </View>
                  )}
                </View>
              </View>
            }
            ListEmptyComponent={
              loadingList && !refreshing ? (
                <ActivityIndicator color="#10b981" style={{ marginVertical: 16 }} />
              ) : (
                <Text style={[styles.listEmpty, { color: palette.textMuted }]}>
                  {screenshots.length === 0 ? t("emptyList") : t("emptySearch")}
                </Text>
              )
            }
            ListFooterComponent={<View style={{ height: 24 }} />}
            renderItem={({ item }) => (
              <Pressable
                style={[styles.gridItem, { width: gridSize, height: gridSize }, selectionMode && selectedIds.has(item.id) && styles.gridItemSelected]}
                onPress={() => (selectionMode ? toggleSelect(item.id) : setModalScreenshot(item))}
                onLongPress={() => (!selectionMode ? Alert.alert(t("delete"), t("confirmDeleteOne"), [{ text: t("cancel") }, { text: t("delete"), style: "destructive", onPress: () => deleteScreenshot(item.id) }]) : undefined)}
                accessibilityLabel={item.title || (lang === "tr" ? "Ekran görüntüsü" : "Screenshot")}
                accessibilityHint={selectionMode ? (lang === "tr" ? "Seçmek için çift tıklayın" : "Double tap to select") : (lang === "tr" ? "Açmak için çift tıklayın, uzun basınca sil" : "Double tap to open, long press to delete")}
                accessibilityRole="image"
                accessibilityState={{ selected: selectionMode ? selectedIds.has(item.id) : undefined }}
              >
                <Image source={{ uri: item.image_url }} style={styles.gridImage} resizeMode="cover" />
                {selectionMode && (
                  <View style={[styles.checkbox, selectedIds.has(item.id) && styles.checkboxChecked]}>
                    {selectedIds.has(item.id) && <Text style={styles.checkboxText}>✓</Text>}
                  </View>
                )}
              </Pressable>
            )}
          />

          <Modal visible={!!modalScreenshot} transparent animationType="fade">
            <View style={[styles.modalOverlay, modalSafePadding]}>
              <View style={[styles.modalContent, { backgroundColor: palette.card, borderRadius: 12, padding: 20 }]}>
                {modalScreenshot && (
                  <>
                    <Image source={{ uri: modalScreenshot.image_url }} style={styles.modalImage} resizeMode="contain" />
                    <View style={styles.modalActions}>
                      <TouchableOpacity style={[styles.modalBtn, { backgroundColor: palette.input }]} onPress={() => { setModalScreenshot(null); setShowZoomModal(false); }}>
                        <Text style={[styles.modalBtnText, { color: palette.text }]}>{t("close")}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.modalBtn, { backgroundColor: palette.input }]} onPress={() => { setEditModalScreenshot(modalScreenshot); setEditTitle(modalScreenshot.title); setEditTags((modalScreenshot.tags ?? []).join(", ")); }}>
                        <Text style={[styles.modalBtnText, { color: palette.text }]}>{t("edit")}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.modalBtn, { backgroundColor: palette.input }]} onPress={() => { setShowZoomModal(true); setZoomScale(1); }}>
                        <Text style={[styles.modalBtnText, { color: palette.text }]}>{t("zoom")}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.modalBtn, styles.modalBtnDanger]}
                        onPress={() => Alert.alert(t("delete"), t("confirmDeleteOne"), [{ text: t("cancel") }, { text: t("delete"), style: "destructive", onPress: () => deleteScreenshot(modalScreenshot.id) }])}
                      >
                        <Text style={styles.modalBtnText}>{t("delete")}</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            </View>
          </Modal>

          <Modal visible={showZoomModal && !!modalScreenshot} transparent animationType="fade">
            <View style={[styles.zoomOverlay, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
              <TouchableOpacity style={[styles.zoomClose, { top: insets.top + 12, right: insets.right + 24, backgroundColor: palette.card }]} onPress={() => setShowZoomModal(false)}>
                <Text style={[styles.modalBtnText, { color: palette.text }]}>{t("close")}</Text>
              </TouchableOpacity>
              <ScrollView
                style={styles.zoomScroll}
                contentContainerStyle={[styles.zoomContent, { minWidth: winWidth * zoomScale, minHeight: winHeight * zoomScale }]}
                centerContent
              >
                {modalScreenshot && <Image source={{ uri: modalScreenshot.image_url }} style={[styles.zoomImage, { width: winWidth * zoomScale, height: winHeight * zoomScale }]} resizeMode="contain" />}
              </ScrollView>
              <View style={[styles.zoomControls, { paddingBottom: Math.max(16, insets.bottom) }]}>
                <TouchableOpacity style={styles.modalBtn} onPress={() => setZoomScale((s) => Math.max(1, s - 0.5))}>
                  <Text style={[styles.modalBtnText, { color: palette.text }]}>−</Text>
                </TouchableOpacity>
                <Text style={[styles.modalBtnText, { color: palette.text }]}>{Math.round(zoomScale * 100)}%</Text>
                <TouchableOpacity style={styles.modalBtn} onPress={() => setZoomScale((s) => Math.min(4, s + 0.5))}>
                  <Text style={[styles.modalBtnText, { color: palette.text }]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          <Modal visible={!!editModalScreenshot} transparent animationType="fade">
            <View style={[styles.modalOverlay, modalSafePadding]}>
              <View style={[styles.modalContent, { backgroundColor: palette.card, borderRadius: 12, padding: 20 }]}>
                <Text style={[styles.cardTitle, { color: palette.text }]}>{t("titleAndTags")}</Text>
                <TextInput style={[styles.searchInput, { backgroundColor: palette.input, color: palette.text }]} placeholder={t("title")} placeholderTextColor={palette.textMuted} value={editTitle} onChangeText={setEditTitle} />
                <TextInput style={[styles.searchInput, { backgroundColor: palette.input, color: palette.text }]} placeholder={t("tags")} placeholderTextColor={palette.textMuted} value={editTags} onChangeText={setEditTags} />
                <View style={styles.modalActions}>
                  <TouchableOpacity style={[styles.modalBtn, { backgroundColor: palette.input }]} onPress={() => setEditModalScreenshot(null)}>
                    <Text style={[styles.modalBtnText, { color: palette.text }]}>{t("cancel")}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalBtn, styles.modalBtnPrimary]}
                    onPress={() => editModalScreenshot && updateScreenshotMetadata(editModalScreenshot.id, editTitle, editTags.split(",").map((s) => s.trim()).filter(Boolean))}
                  >
                    <Text style={styles.modalBtnText}>{t("save")}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          <Modal visible={!!editingBoard} transparent animationType="fade">
            <View style={[styles.modalOverlay, modalSafePadding]}>
              <View style={[styles.modalContent, { backgroundColor: palette.card, borderRadius: 12, padding: 20 }]}>
                <Text style={[styles.cardTitle, { color: palette.text }]}>{t("editBoard")}</Text>
                <TextInput style={[styles.searchInput, { backgroundColor: palette.input, color: palette.text }]} placeholder={t("boardNamePlaceholder")} placeholderTextColor={palette.textMuted} value={editBoardName} onChangeText={setEditBoardName} />
                <View style={styles.boardPickerRow}>
                  <Text style={[styles.boardPickerLabel, { color: palette.textMuted }]}>{t("color")}:</Text>
                  <View style={styles.colorRow}>
                    {BOARD_COLORS.map((c) => (
                      <TouchableOpacity key={c} style={[styles.colorChip, { backgroundColor: c }, editBoardColor === c && styles.colorChipActive]} onPress={() => setEditBoardColor(c)} />
                    ))}
                  </View>
                </View>
                <View style={styles.modalActions}>
                  <TouchableOpacity style={[styles.modalBtn, { backgroundColor: palette.input }]} onPress={() => setEditingBoard(null)}>
                    <Text style={[styles.modalBtnText, { color: palette.text }]}>{t("cancel")}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalBtn, styles.modalBtnPrimary]}
                    onPress={() => editingBoard && updateBoard(editingBoard.id, editBoardName.trim(), editBoardColor)}
                  >
                    <Text style={styles.modalBtnText}>{t("save")}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalBtn, styles.modalBtnDanger]}
                    onPress={() => editingBoard && Alert.alert(lang === "tr" ? "Panoyu sil" : "Delete board", t("deleteBoardConfirm"), [{ text: t("cancel") }, { text: t("delete"), style: "destructive", onPress: () => deleteBoard(editingBoard.id) }])}
                  >
                    <Text style={styles.modalBtnText}>{t("delete")}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          <Modal visible={showSetPinModal} transparent animationType="fade">
            <View style={[styles.modalOverlay, modalSafePadding]}>
              <View style={[styles.modalContent, { backgroundColor: palette.card, borderRadius: 12, padding: 20 }]}>
                <Text style={[styles.cardTitle, { color: palette.text }]}>{t("setPin")}</Text>
                <Text style={[styles.modalHint, { color: palette.textMuted }]}>{t("pinHint")}</Text>
                <TextInput style={[styles.searchInput, { backgroundColor: palette.input, color: palette.text }]} placeholder="PIN" placeholderTextColor={palette.textMuted} value={setPinValue} onChangeText={setSetPinValue} keyboardType="number-pad" maxLength={6} secureTextEntry />
                <View style={styles.modalActions}>
                  <TouchableOpacity style={[styles.modalBtn, { backgroundColor: palette.input }]} onPress={() => { setShowSetPinModal(false); setSetPinValue(""); }}>
                    <Text style={[styles.modalBtnText, { color: palette.text }]}>{t("cancel")}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.modalBtn, styles.modalBtnPrimary]} onPress={() => saveNewPin(setPinValue)}>
                    <Text style={styles.modalBtnText}>{t("save")}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          <Modal visible={pendingGalleryUris !== null && pendingGalleryUris.length > 0} transparent animationType="fade">
            <View style={[styles.modalOverlay, modalSafePadding]}>
              <View style={[styles.modalContent, { backgroundColor: palette.card, borderRadius: 12, padding: 20 }]}>
                <Text style={[styles.cardTitle, { color: palette.text }]}>{t("galleryModalTitle")}</Text>
                <Text style={[styles.modalHint, { color: palette.textMuted }]}>{pendingGalleryUris?.length} {t("galleryHint")}</Text>
                <TextInput
                  style={[styles.searchInput, { backgroundColor: palette.input, color: palette.text }]}
                  placeholder={t("titleOptional")}
                  placeholderTextColor={palette.textMuted}
                  value={galleryUploadTitle}
                  onChangeText={setGalleryUploadTitle}
                />
                {boards.length > 0 && (
                  <View style={styles.boardPickerRow}>
                    <Text style={[styles.boardPickerLabel, { color: palette.textMuted }]}>{lang === "tr" ? "Pano:" : "Board:"}</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.boardTabs} nestedScrollEnabled>
                      {boards.map((b) => (
                        <TouchableOpacity
                          key={b.id}
                          style={[styles.boardChip, lastBoardIdForUpload === b.id && styles.boardChipActive]}
                          onPress={() => setLastBoardIdForUpload(b.id)}
                        >
                          <View style={[styles.boardDot, { backgroundColor: b.color || "#22c55e" }]} />
                          <Text style={styles.boardChipText}>{b.name}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.modalBtn, { backgroundColor: palette.input }]}
                    onPress={() => { setPendingGalleryUris(null); setGalleryUploadTitle(""); }}
                  >
                    <Text style={[styles.modalBtnText, { color: palette.text }]}>{t("cancel")}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalBtn, styles.modalBtnPrimary]}
                    onPress={confirmGalleryUpload}
                    disabled={loading}
                  >
                    {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.modalBtnText}>{t("add")}</Text>}
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          <Modal visible={showCreateBoardModal} transparent animationType="fade">
            <View style={[styles.modalOverlay, modalSafePadding]}>
              <View style={[styles.modalContent, { backgroundColor: palette.card, borderRadius: 12, padding: 20 }]}>
                <Text style={[styles.cardTitle, { color: palette.text }]}>{t("newBoardTitle")}</Text>
                <TextInput
                  style={[styles.searchInput, { backgroundColor: palette.input, color: palette.text }]}
                  placeholder={t("newBoardPlaceholder")}
                  placeholderTextColor={palette.textMuted}
                  value={newBoardName}
                  onChangeText={setNewBoardName}
                  autoFocus
                />
                <View style={styles.boardPickerRow}>
                  <Text style={[styles.boardPickerLabel, { color: palette.textMuted }]}>{t("color")}:</Text>
                  <View style={styles.colorRow}>
                    {BOARD_COLORS.map((c) => (
                      <TouchableOpacity
                        key={c}
                        style={[styles.colorChip, { backgroundColor: c }, newBoardColor === c && styles.colorChipActive]}
                        onPress={() => setNewBoardColor(c)}
                      />
                    ))}
                  </View>
                </View>
                <View style={styles.modalActions}>
                  <TouchableOpacity style={[styles.modalBtn, { backgroundColor: palette.input }]} onPress={() => { setShowCreateBoardModal(false); setNewBoardName(""); }}>
                    <Text style={[styles.modalBtnText, { color: palette.text }]}>{t("cancel")}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalBtn, styles.modalBtnPrimary]}
                    onPress={createBoard}
                    disabled={creatingBoard}
                  >
                    {creatingBoard ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.modalBtnText}>{t("create")}</Text>}
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      )}

      {message ? (
        <View style={[styles.message, { backgroundColor: theme === "dark" ? "#064e3b" : "#d1fae5" }]}>
          <Text style={[styles.messageText, { color: theme === "dark" ? "#34d399" : "#059669" }]}>{message}</Text>
        </View>
      ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#18181b",
    alignItems: "center",
  },
  containerSafe: {
    paddingTop: 0,
    paddingBottom: 0,
  },
  inner: {
    flex: 1,
    width: "100%",
    paddingTop: 12,
    paddingBottom: 12,
  },
  centeredCard: {
    flex: 1,
    justifyContent: "center",
    width: "100%",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#10b981",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#71717a",
    marginBottom: 32,
  },
  card: {
    backgroundColor: "#27272a",
    borderRadius: 12,
    padding: 20,
    width: "100%",
    maxWidth: 360,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    color: "#a1a1aa",
    marginBottom: 8,
    lineHeight: 20,
  },
  privacyNote: {
    fontSize: 12,
    color: "#71717a",
    marginBottom: 12,
  },
  boardPickerRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  boardPickerLabel: { fontSize: 14, color: "#a1a1aa", marginRight: 8 },
  boardTabs: { flex: 1, maxHeight: 36 },
  boardChip: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, backgroundColor: "#3f3f46", marginRight: 8 },
  boardChipActive: { backgroundColor: "#064e3b", borderWidth: 1, borderColor: "#10b981" },
  boardChipAdd: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, backgroundColor: "#27272a", marginRight: 8, justifyContent: "center" },
  boardChipAddText: { color: "#10b981", fontSize: 13, fontWeight: "600" },
  boardDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  boardChipText: { color: "#fff", fontSize: 13 },
  searchHint: { fontSize: 12, color: "#71717a", marginTop: 4, marginBottom: 8 },
  colorRow: { flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" },
  colorChip: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: "transparent" },
  colorChipActive: { borderColor: "#fff", transform: [{ scale: 1.1 }] },
  filterChipAdd: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, backgroundColor: "#27272a", marginLeft: 4, justifyContent: "center" },
  filterChipAddText: { color: "#10b981", fontSize: 13, fontWeight: "600" },
  input: {
    backgroundColor: "#3f3f46",
    borderRadius: 8,
    padding: 14,
    color: "#fff",
    fontSize: 16,
    marginBottom: 12,
  },
  loginError: {
    color: "#f87171",
    fontSize: 14,
    marginBottom: 12,
  },
  linkButton: {
    marginTop: 16,
    alignItems: "center",
  },
  linkText: {
    color: "#10b981",
    fontSize: 14,
  },
  btn: {
    backgroundColor: "#10b981",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  btnDisabled: {
    opacity: 0.7,
  },
  btnSecondary: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#52525b",
    marginBottom: 16,
  },
  btnSecondaryText: {
    color: "#a1a1aa",
    fontSize: 14,
  },
  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  badge: {
    backgroundColor: "#064e3b",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 24,
  },
  badgeText: {
    color: "#34d399",
    fontSize: 14,
    fontWeight: "500",
  },
  scrollContent: { flex: 1, width: "100%" },
  listContent: { alignItems: "center", paddingBottom: 32 },
  listSection: {
    width: "100%",
    maxWidth: 360,
    marginTop: 24,
    paddingHorizontal: 4,
  },
  listHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  listTitle: { fontSize: 18, fontWeight: "600", color: "#fff" },
  selectionToggle: { padding: 4 },
  errorRow: { flexDirection: "row", alignItems: "center", marginBottom: 8, gap: 8 },
  listErrorText: { flex: 1, color: "#f87171", fontSize: 14 },
  retryBtn: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: "#27272a", borderRadius: 8 },
  retryBtnText: { color: "#10b981", fontSize: 14 },
  searchInput: {
    backgroundColor: "#3f3f46",
    borderRadius: 8,
    padding: 10,
    color: "#fff",
    fontSize: 14,
    marginBottom: 8,
  },
  filterTabs: { marginBottom: 8, maxHeight: 40 },
  filterChip: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: "#3f3f46", marginRight: 8 },
  filterChipActive: { backgroundColor: "#064e3b" },
  filterChipText: { color: "#fff", fontSize: 13 },
  bulkBar: { flexDirection: "row", alignItems: "center", marginBottom: 8, gap: 8 },
  bulkText: { color: "#a1a1aa", fontSize: 14 },
  bulkBtn: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: "#27272a", borderRadius: 8 },
  bulkBtnText: { color: "#fff", fontSize: 14 },
  gridRow: { gap: GRID_GAP, marginBottom: GRID_GAP },
  gridItem: { borderRadius: 8, overflow: "hidden", backgroundColor: "#27272a" },
  gridItemSelected: { borderWidth: 2, borderColor: "#10b981" },
  checkbox: { position: "absolute", top: 6, right: 6, width: 22, height: 22, borderRadius: 11, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center" },
  checkboxChecked: { backgroundColor: "#10b981" },
  checkboxText: { color: "#fff", fontWeight: "bold", fontSize: 12 },
  listEmpty: {
    color: "#71717a",
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 24,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  gridImage: {
    width: "100%",
    height: "100%",
    backgroundColor: "#27272a",
  },
  headerButtons: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  btnSmall: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: "#27272a", alignItems: "center" },
  sortRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.9)", justifyContent: "center", alignItems: "center", padding: 24 },
  modalContent: { width: "100%", maxWidth: 400 },
  modalImage: { width: "100%", aspectRatio: 1, borderRadius: 12, backgroundColor: "#27272a" },
  modalActions: { flexDirection: "row", justifyContent: "space-between", marginTop: 16, gap: 12 },
  modalBtn: { flex: 1, padding: 14, borderRadius: 8, backgroundColor: "#27272a", alignItems: "center" },
  modalBtnDanger: { backgroundColor: "#7f1d1d" },
  modalBtnPrimary: { backgroundColor: "#059669" },
  modalBtnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  modalHint: { fontSize: 13, color: "#a1a1aa", marginBottom: 12 },
  zoomOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.95)" },
  zoomClose: { position: "absolute", top: 48, right: 24, zIndex: 10, padding: 12, backgroundColor: "#27272a", borderRadius: 8 },
  zoomScroll: { flex: 1 },
  zoomContent: { flexGrow: 1, justifyContent: "center", alignItems: "center" },
  zoomImage: {},
  zoomControls: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 16, paddingVertical: 16 },
  onboardingCard: { backgroundColor: "#064e3b", borderRadius: 12, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: "#10b981" },
  message: {
    marginTop: 24,
    padding: 12,
    backgroundColor: "#064e3b",
    borderRadius: 8,
  },
  messageText: {
    color: "#34d399",
  },
  error: {
    color: "#f87171",
    textAlign: "center",
    padding: 16,
  },
});
