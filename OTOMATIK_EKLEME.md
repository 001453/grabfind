# GrabFind - Otomatik Ekran Görüntüsü Ekleme

Masaüstü ve mobil uygulamalarla ekran görüntülerini otomatik olarak GrabFind'a ekleyebilirsiniz.

---

## 1. Masaüstü Uygulaması (Electron)

### Kurulum

```bash
cd grabfind/desktop
npm install
```

### Yapılandırma

`.env` dosyası oluşturun (`.env.example`'dan kopyalayın):

```
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
WEB_APP_URL=http://localhost:3000
```

### Çalıştırma

1. Web uygulamasını çalıştırın: `npm run dev` (grabfind kök dizininde)
2. Masaüstü uygulamasını başlatın: `cd desktop && npm start`
3. "GrabFind'da Giriş Yap" butonuna tıklayın
4. Tarayıcıda giriş yapın
5. İzlenecek klasörü seçin (varsayılan: `Pictures\Screenshots`)
6. Bu klasöre eklenen her yeni PNG/JPG otomatik olarak GrabFind'a yüklenecek

### Nasıl Çalışır

- Windows: `C:\Users\<kullanıcı>\Pictures\Screenshots`
- Ekran görüntüsü aldığınızda (Win+Shift+S veya PrintScreen) dosya bu klasöre kaydedilir
- Masaüstü uygulaması klasörü izler ve yeni görselleri otomatik yükler
- Uygulama sistem tepsisinde (tray) çalışır

---

## 2. Mobil Uygulama (Expo)

### Kurulum

```bash
cd grabfind/mobile
npm install
```

### Yapılandırma

`.env` dosyası oluşturun:

```
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
EXPO_PUBLIC_WEB_APP_URL=https://grabfind.vercel.app
```

> **Not:** Mobil cihazdan web uygulamasına erişebilmesi için `WEB_APP_URL` bilgisayarınızın yerel IP'si (örn. `http://192.168.1.176:3000`) veya deploy edilmiş URL olmalı.

### Çalıştırma

**Expo Go ile (Paylaşım hariç):**

```bash
npx expo start
```

- Expo Go'da Share Intent çalışmaz; sadece "Galeriden Seç" kullanılabilir

**Development Build (Paylaşım ile):**

```bash
npx expo prebuild --no-install
npx expo run:android
# veya iOS için: npx expo run:ios
```

- Paylaşım özelliği için custom dev client gerekir
- Ekran görüntüsü alınca **Paylaş → GrabFind** ile otomatik eklenir

### Giriş Akışı

1. Mobil uygulamada "Web'de Giriş Yap" tıkla
2. Tarayıcıda GrabFind'a giriş yap
3. Giriş sonrası `grabfind://auth` ile mobil uygulamaya dön
4. Artık "Galeriden Seç" veya Paylaş ile SS ekleyebilirsin

---

## Özet

| Platform | Otomatik Ekleme | Manuel Ekleme |
|----------|-----------------|---------------|
| **Masaüstü** | Screenshots klasörüne kaydedilen SS otomatik | - |
| **Mobil (Dev Build)** | Paylaş → GrabFind ile SS | Galeriden Seç |
| **Mobil (Expo Go)** | - | Galeriden Seç |
