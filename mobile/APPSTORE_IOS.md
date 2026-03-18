# GrabFind – iOS App Store’a Yükleme Adımları

Proje çalışır durumda; sadece App Store’a gönderme adımları bu rehberde.

---

## Adım adım sıra (takip için)

| # | Ne yapacaksınız | Bitti mi? |
|---|------------------|-----------|
| 0 | **Ön koşul:** Apple Developer üyeliği ($99/yıl) + EAS girişi `npx eas login` | ☐ |
| 1 | **App Store Connect**’te uygulama oluştur → **Apple ID** (sayı) al | ☐ |
| 2 | **Apple Developer**’da App Group `group.com.grabfind.mobile` + her iki Identifier’da App Groups açık olsun | ☐ |
| 3 | **eas.json** içinde `ascAppId` alanına Apple ID’yi yaz | ☐ |
| 4 | **Production build:** `npx eas build --platform ios --profile production` | ☐ |
| 5 | **Gönder:** `npx eas submit --platform ios --profile production --latest` | ☐ |
| 6 | **App Store Connect**’te mağaza bilgisi (ekran görüntüleri, açıklama, gizlilik) doldur | ☐ |
| 7 | **Submit for Review** tıkla → inceleme 24–48 saat | ☐ |

Aşağıda her adımın detayı var.

---

## Ön koşullar

- [x] Proje derleniyor, testler tamam
- [ ] **Apple Developer Program** üyeliği ($99/yıl) – [developer.apple.com](https://developer.apple.com/programs/)
- [ ] **App Store Connect**’te uygulama kaydı (aşağıda)
- [ ] **EAS** ile giriş: `npx eas login`

---

## Adım 1: App Store Connect’te uygulama oluşturma

### 1a) App Group (Share Extension için zorunlu – önce bunu yapın)

Paylaşım uzantısı ana uygulama ile aynı App Group’u kullanır. Projede sabit değer: **group.com.grabfind.mobile**.

1. [Apple Developer → Identifiers](https://developer.apple.com/account/resources/identifiers/list) sayfasında üstten **App Groups** sekmesine geçin (veya sol menüden **App Groups**).
2. **+** ile yeni grup ekleyin.
3. **Description:** GrabFind App Group  
4. **Identifier:** `group.com.grabfind.mobile` (tam bu şekilde)
5. **Register** → Bitti.

### 1b) Ana uygulama ve Share Extension identifier’larında App Groups ekleyin

**com.grabfind.mobile** (ana uygulama):

- Identifiers listesinde **com.grabfind.mobile** satırına tıklayın.
- **Capabilities** bölümünde **App Groups**’u işaretleyin → **Edit** → **group.com.grabfind.mobile**’ı seçin (1a’da oluşturduğunuz) → **Save** → **Save**.

**com.grabfind.mobile.share-extension** (paylaşım uzantısı):

- Identifiers listesinde **com.grabfind.mobile.share-extension** satırına tıklayın.
- **App Groups**’u işaretleyin → **Edit** → **group.com.grabfind.mobile**’ı seçin → **Save** → **Save**.

İkisinde de aynı grup seçili olmalı; yoksa build’de “Provisioning profile doesn't support the group” hatası çıkar.

### 1c) Bundle ID’ler (zaten varsa atlayın)

- **com.grabfind.mobile** ve **com.grabfind.mobile.share-extension** ekranda görünüyorsa bu adım tamam.
- Yoksa Identifiers → **+** → App IDs → **Explicit** ile `com.grabfind.mobile` (ve gerekirse Share Extension için ayrı bir App ID) oluşturun; her ikisine de yukarıdaki App Group’u ekleyin.

### 1d) App Store Connect’te uygulama kaydı

1. [App Store Connect](https://appstoreconnect.apple.com) → **Apps** → **+** → **New App**
2. **Platforms:** iOS (işaretli)
3. **Name:** GrabFind
4. **Primary Language:** Turkish (veya English)
5. **Bundle ID:** Açılır listeden **com.grabfind.mobile** seçin (1a’da oluşturduysanız burada görünür)
6. **SKU:** `grabfind-mobile-001` (benzersiz bir kod, değiştirebilirsiniz)
7. **User Access:** Full Access
8. **Create** ile kaydedin.

### 1e) Apple ID (ascAppId) değerini alın

- Aynı uygulama sayfasında sol menüden **App Information** (veya Genel altında) → **General** bölümünde **Apple ID** (sadece sayı, örn. `1234567890`) yazar. Bu değeri kopyalayın; **Adım 3**’te `eas.json` içine yazacaksınız.

---

## Adım 2: Production build almak

```bash
cd mobile
npx eas build --platform ios --profile production
```

- İlk seferde Apple hesabı / sertifika sorulursa EAS yönlendirir.
- Build EAS sunucusunda biter; tamamlanınca sayfada **.ipa** indirme linki çıkar.
- İsterseniz bu .ipa’yı önce TestFlight’a yükleyip test edebilirsiniz.

---

## Adım 3: eas.json’da App Store Connect ID’yi ayarlamak

1. Projede **mobile/eas.json** dosyasını açın.
2. `"ascAppId": ""` olan yeri bulun.
3. Tırnak içine App Store Connect’ten kopyaladığınız **Apple ID** sayısını yazın. Örnek: `"ascAppId": "1234567890"`

```json
"submit": {
  "production": {
    "ios": {
      "ascAppId": "1234567890"
    }
  }
}
```

Dosyayı kaydedin. Bu adım **Adım 1**’i bitirdikten (uygulamayı oluşturup Apple ID’yi aldıktan) sonra yapılır.

---

## Adım 4: App Store’a göndermek (EAS Submit)

**Seçenek A – En son build’i gönder:**

```bash
cd mobile
npx eas submit --platform ios --profile production --latest
```

**Seçenek B – Build alır almaz otomatik gönder:**

```bash
npx eas build --platform ios --profile production --auto-submit
```

Gönderim sonrası build, App Store Connect’te **TestFlight** veya **App Store** sekmesinde “İnceleme Bekliyor” benzeri durumda görünür.

---

## Adım 5: App Store sayfasını doldurmak (İnceleme öncesi)

App Store Connect’te uygulamanızı açın ve şunları tamamlayın:

| Alan | Ne yazılır / yapılır |
|------|----------------------|
| **Sürüm bilgisi** | Örn. 1.0.0, “İlk sürüm” notu |
| **Ekran görüntüleri** | iPhone (6.7", 6.5", 5.5" vb.) – gerekli tüm boyutlar |
| **Açıklama** | Uygulamanın ne yaptığı (Türkçe/İngilizce) |
| **Anahtar kelimeler** | ekran görüntüsü, screenshot, paylaşım, panolar vb. |
| **Gizlilik politikası URL** | Zorunlu – örn. `https://grabfind.vercel.app/gizlilik` |
| **Kategori** | Örn. Productivity veya Photo & Video |
| **Yaş sınırı** | Genelde 4+ |
| **İnceleme notu** | Gerekirse test hesabı (e-posta/şifre) |

**Gizlilik:** “App Privacy” bölümünde veri toplama (ör. e-posta, hesap) varsa bildirin; Supabase auth kullanıyorsanız genelde “Account” işaretlenir.

---

## Adım 6: İncelemeye göndermek

1. Tüm zorunlu alanlar dolu mu kontrol edin.
2. **Add for Review** / **Submit for Review** butonuna tıklayın.
3. Export / encryption sorusu gelirse: Uygulama şifreleme kullanmıyorsa **No** (zaten `ITSAppUsesNonExemptEncryption: false` app.json’da var).
4. İnceleme genelde 24–48 saat sürer; red gelirse e-posta ve Resolution Center’da açıklama düşer.

---

## Hızlı komut özeti

```bash
cd mobile

# 1) Production iOS build
npx eas build --platform ios --profile production

# 2) (eas.json'da ascAppId doldurulduysa) Son build'i App Store'a gönder
npx eas submit --platform ios --profile production --latest
```

---

## Sık karşılaşılanlar

- **“No builds found”:** Önce `eas build --platform ios --profile production` alın, bittikten sonra `eas submit --latest` çalıştırın.
- **“ascAppId required”:** App Store Connect’te uygulamayı oluşturup **Apple ID**’yi `eas.json` → `submit.production.ios.ascAppId` içine yazın.
- **Provisioning / App Group hatası:** BUILD.md içindeki “iOS: Provisioning profile doesn’t support the group…” bölümüne bakın.

Bu adımlar tamamlandığında GrabFind, iOS App Store’da yayına hazır hale gelir.
