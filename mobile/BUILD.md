# GrabFind Mobil - iOS Öncelikli Build

## Çalışma akışı (önce test, en son build)

Hedef **iOS’ta deneme / build** olduğu için önce build almadan test edin, hataları düzeltin, en son iOS build alın.

| Adım | Ne yapılır | Komut / yöntem |
|------|------------|-----------------|
| **1. Test (build yok)** | Arayüz, akış, paylaşım mantığı | Expo Go veya Android yerel (aşağıda) |
| **2. Kontrol** | Tip / derleme hatası var mı? | `npm run check` |
| **3. iOS build** | Sadece her şey tamamsa | `npm run build:ios` |

Build almadan test için seçenekler:

- **Expo Go (aynı Wi‑Fi):** `npm start` veya `npm run start:clear` → telefonda Expo Go ile QR tara. Hızlı; Share Extension hariç her şeyi denersiniz.
- **Expo Go – farklı IP / farklı ağ (iOS veya Android):** Bilgisayar ve telefon aynı ağda değilse (ör. telefon mobil veride, siz ev Wi‑Fi’sinde; veya ürünü başka birine test ettiriyorsanız) **tunnel** kullanın. Böylece cihaz internetteki bir adres üzerinden projeyi indirir.
  ```bash
  npm run start:tunnel
  ```
  veya: `npx expo start --tunnel`  
  Açılan QR kodu **iOS’ta** Kamera veya Expo Go ile, **Android’de** Expo Go ile tarayın. İlk çalıştırmada tunnel kurulur (birkaç saniye sürebilir).
- **iOS’ta test:** iPhone’a App Store’dan **Expo Go** yükleyin. Yukarıdaki `npm start` (aynı Wi‑Fi) veya `npm run start:tunnel` (farklı ağ) ile çıkan QR’ı iPhone kamerasıyla tarayıp “Expo Go’da Aç” deyin; uygulama yüklenir.
- **Android yerel:** `npm run run:android` (emülatör veya USB). Tam uygulama (Share dahil) çalışır; çoğu hata iOS’a geçmeden yakalanır.
- **Web:** `npm run web` → tarayıcıda arayüz testi.

Hata kalmadığına emin olduktan sonra: `npm run build:ios` ile iOS build alın.

---

## Mobil–Web giriş akışı ("Web'de Giriş Yap" nasıl çalışır?)

1. **Mobilde** "Web'de Giriş Yap"a basarsınız → Telefonun tarayıcısı açılır ve **web uygulamanıza** gider (örn. `https://grabfind.vercel.app/desktop-auth`). Bu adresin Vercel’de (veya kendi sunucunuzda) çalışıyor olması gerekir.
2. **Web sayfasında** e-posta ve şifre ile giriş yaparsınız (Supabase girişi).
3. Giriş başarılı olunca sayfa **"GrabFind uygulamasında aç"** butonunu gösterir. Bu butona basınca `grabfind://auth?token=...` açılır ve (mümkünse) GrabFind uygulaması açılarak oturum kaydedilir.
4. **Önemli:** Web uygulaması (Next.js) Vercel’de deploy edilmeli ve **aynı Supabase projesi** kullanılmalı (Vercel ortam değişkenleri: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Mobil `.env` içindeki `EXPO_PUBLIC_WEB_APP_URL` ise bu web adresi olmalı (örn. `https://grabfind.vercel.app`).

Expo Go’da bazen `grabfind://` linki uygulamayı açmayabilir; o durumda "GrabFind uygulamasında aç"a bastıktan sonra GrabFind’ı elle açın; oturum yine de sunucuda kayıtlı olabilir (geliştirme build’de deep link daha tutarlı çalışır).

---

## Ön Gereksinimler

1. **Expo hesabı:** [expo.dev](https://expo.dev) üzerinden ücretsiz hesap oluşturun
2. **EAS CLI:** Otomatik yüklenir (`npx eas-cli`)

---

## 1. EAS Projesini Başlat (İlk Kez)

Proje dizininde terminal açın:

```bash
cd grabfind/mobile
npx eas-cli init
```

- Expo'ya giriş yapın (browser açılacak)
- "Would you like to create a project for @kullaniciadi/grabfind-mobile?" → **Y** (Evet)
- Proje oluşturulduktan sonra `app.json` içine `extra.eas.projectId` eklenecek

---

## 2. Build almadan test (önce bunu yapın)

Kod değiştirdikten sonra build almadan hızlı deneme:

```bash
cd mobile
npm start
```

Telefonda **Expo Go** ile QR kodu tarayın. (Share Extension bu modda çalışmaz; arayüz ve akış testi için yeterli.)

Tam uygulama (Share dahil) test için Android’de yerel çalıştırma:

```bash
cd mobile
npm run run:android
```

Build almadan önce tip hatası olmadığını kontrol etmek için:

```bash
cd mobile
npm run check
```

Hata varsa düzeltin; `npm run check` temiz geçene kadar iOS build almayın.

---

## 3. iOS Build (en son bu adım)

Test ve `npm run check` tamamsa iOS build alın:

1. **Apple Developer hesabı** gerekir ($99/yıl)
2. EAS otomatik sertifika/provisioning yönetir

```bash
cd mobile
npm run build:ios
```

veya:

```bash
npx eas build --platform ios --profile preview
```

> **Not:** Windows'ta iOS build yapılamaz; EAS cloud üzerinde çalışır. Build tamamlanınca .ipa indirilir. TestFlight veya cihaza kurulum için Apple Developer hesabı şarttır.

---

## 4. Android APK Build (isteğe bağlı)

```bash
cd mobile
npm run build:android
```

- Build cloud'da başlar (5–15 dakika sürebilir)
- Bittiğinde APK indirme linki verilir
- Telefona yükleyip kurun

---

## 5. Test seçenekleri özeti

Build almadan denemek için:

| Yöntem | Ne zaman | Komut | Süre |
|--------|----------|--------|------|
| **Expo Go** | Sadece arayüz / mantık testi (Share Extension hariç) | `npm start` → Telefonda Expo Go ile QR tara | Saniyeler |
| **Android yerel** | Tam uygulama (Share dahil) test | `npm run run:android` (emülatör veya USB’li cihaz) | İlk sefer ~3–5 dk, sonra anında |
| **Tünel ile test** | Telefon ve PC aynı ağda değilse | `npm run test:quick` → QR tara | Saniyeler |

**Android’de hızlı test (önerilen):**

```bash
cd mobile
npm run run:android
```

- Android Studio’da bir emülatör açılı olmalı veya USB ile telefon bağlı olmalı.
- İlk çalıştırmada native build bir kez yapılır (birkaç dakika), sonra kod değişikliklerinde anında yenilenir.
- EAS’a hiç göndermeden günlük geliştirme için idealdir.

**iOS:** Windows’ta yerel iOS build yok; hızlı test için Mac’ta `npm run run:ios` veya EAS build kullanın. Sadece simulator’da deneyecekseniz: `eas build --platform ios --profile preview-simulator` (imza yok, bazen daha hızlı biter).

---

## 6. Hızlı Komutlar (EAS build)

```bash
# Sadece Android APK
npm run build:android

# Sadece iOS
npm run build:ios

# Her iki platform
npx eas build --platform all --profile preview
```

---

## 7. Build Profilleri (eas.json)

| Profil | Açıklama |
|--------|----------|
| **preview** | APK çıktısı, internal dağıtım (test için) |
| **preview-simulator** | Sadece iOS simulator (imza yok, bazen daha hızlı) |
| **production** | Play Store / App Store için |

APK çıktısı `preview` profilinde ayarlıdır.

---

## 8. Mağazaya Yükleme (iOS App Store + Android Play Store)

Önce **iOS’ta kullanmak** için build alın; ardından istersen App Store ve Play Store’a gönderirsiniz.

### 8.1 iOS’ta kullanmak (TestFlight veya doğrudan kurulum)

1. **Production iOS build (App Store’a gönderilebilir .ipa):**
   ```bash
   cd mobile
   npx eas build --platform ios --profile production
   ```
   - Apple Developer hesabı ($99/yıl) gerekir.
   - Build bittikten sonra .ipa indirilir; **TestFlight**’a yükleyebilir veya doğrudan cihaza kurulum için kullanabilirsiniz.

2. **Sadece kendi cihazınızda denemek (preview):**
   ```bash
   npx eas build --platform ios --profile preview
   ```
   - .ipa indirip (Apple Configurator veya EAS sayfasından) cihaza yüklersiniz.

### 8.2 iOS App Store’a göndermek

**Adım adım rehber:** [APPSTORE_IOS.md](./APPSTORE_IOS.md) dosyasına bakın (App Store Connect kaydı, production build, EAS submit, mağaza bilgileri, incelemeye gönderme).

Kısa özet:
1. **App Store Connect:** [appstoreconnect.apple.com](https://appstoreconnect.apple.com) → Yeni uygulama oluşturun (bundle ID: `com.grabfind.mobile`).
2. **EAS ile production build:** `npx eas build --platform ios --profile production`
3. **eas.json** içinde `submit.production.ios.ascAppId` alanına App Store Connect’teki **Apple ID** (sayı) değerini yazın.
4. **Gönderim:** `npx eas submit --platform ios --profile production --latest`
5. App Store Connect’te sürüm bilgisi, ekran görüntüleri, gizlilik metni, açıklama ekleyip incelemeye gönderin.

### 8.3 Android Play Store’a göndermek

1. **Production Android build:**
   ```bash
   cd mobile
   npx eas build --platform android --profile production
   ```
   - Çıktı: AAB (Android App Bundle) veya APK; Play Store için AAB tercih edilir.

2. **Play Console:** [play.google.com/console](https://play.google.com/console) → Uygulama oluşturun (paket: `com.grabfind.mobile`).
3. **Gönderim:**
   ```bash
   npx eas submit --platform android --profile production
   ```
   veya Play Console’da “Production” → “Create new release” ile AAB/APK yükleyin.
4. Mağaza bilgisi, ekran görüntüleri, gizlilik politikası ekleyip yayına alın.

**Sıra özeti:** Önce iOS build al → cihazda/TestFlight’ta dene → sonra App Store ve (istersen) Android Play Store adımlarını uygula.

---

## Sorun Giderme

**"SS aldım, Paylaş’a bastım ama listede GrabFind yok"**

Expo Go ile çalıştırıyorsanız **Paylaş listesinde GrabFind görünmez**. Paylaşım hedefi (Share Extension / intent) native kod gerektirir; Expo Go’da bu yok.

- **Çözüm:** Geliştirme veya production build kullanın:
  - **Android:** `npm run run:android` (USB’li cihaz veya emülatör) veya `npm run build:android` ile APK alıp kurun.
  - **iOS:** Mac’ta `npm run run:ios` veya EAS ile build alıp cihaza kurun (`npm run build:ios`).
- Build’i kurduktan sonra SS alıp “Paylaş” dediğinizde GrabFind listede çıkar.

**"EAS project not configured"**
→ `npx eas init` komutunu çalıştırıp projeyi bağlayın

**"Login required"**
→ `npx eas login` ile giriş yapın

**Build hatası**
→ `npx eas build --platform android --profile preview --clear-cache` ile önbellek temizleyip tekrar deneyin

**iOS: "Provisioning profile doesn't support the group.com.grabfind.mobile App Group" (ShareExtension)**
→ Share Extension profilinde App Group tanımlı değilse:

1. **Kimlik bilgilerini temizleyip yeniden oluşturun:**
   ```bash
   cd mobile
   npx eas credentials --platform ios
   ```
   Menüden **Remove provisioning profile** ile hem ana uygulama hem Share Extension profillerini kaldırın. Çıktıda `com.grabfind.mobile` ve `com.grabfind.mobile.share-extension` için profilleri silin.

2. **Yeniden build alın:** EAS yeni profilleri App Group ile oluşturacaktır.
   ```bash
   npx eas build --platform ios --profile preview
   ```

3. **Hata devam ederse** Apple Developer Console’da elle ekleyin:
   - [Identifiers](https://developer.apple.com/account/resources/identifiers/list) → `com.grabfind.mobile.share-extension` App ID’yi açın
   - **App Groups** capability’sini ekleyin, **Edit** ile `group.com.grabfind.mobile` grubunu ekleyin (yoksa önce **App Groups** bölümünden grubu oluşturun)
   - Kaydedin, sonra yukarıdaki 1–2 adımlarını tekrarlayın
