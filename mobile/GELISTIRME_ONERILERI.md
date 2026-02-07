# GrabFind Mobil – Geliştirme Önerileri

## Yapılan (uygulandı)

- **Listeleme** – Grid, pull-to-refresh, FlatList, yerel cihazda saklama.
- **Görseller sadece cihazda** – Supabase’e yükleme yok; sunucuda sadece giriş (şifreler hash’li).
- **Büyük görüntüleme + silme** – Modal, uzun basınca silme, çoklu seçimle toplu silme, yakınlaştırma (zoom).
- **Panolar** – Listeleme, eklerken pano seçimi, panoya göre filtre, pano düzenleme/silme (uzun basınca), yerel kayıt.
- **Arama / filtre** – Başlık veya etiket; pano filtresi.
- **Sıralama** – Yeni / Eski / A–Z / Z–A (tarih ve başlık).
- **Çoklu seçim** – Toplu silme, panoya taşıma.
- **Yedekleme** – Tüm görselleri paylaş (Share) ile dışa aktarma.
- **Uygulama kilidi** – PIN (açılışta, aç/kapat).
- **Şifremi unuttum** – Supabase ile e-posta ile şifre sıfırlama.
- **Onboarding** – İlk açılışta kısa ipucu kartı.
- **Tema** – Açık / koyu tema seçimi.
- **Dil** – TR / EN.
- **Etiket/başlık düzenleme** – Görsel modalda "Düzenle" ile başlık ve etiketler.
- **Yerel senkron** – Görseller `documentDirectory/screenshots/`, liste/panolar AsyncStorage (kullanıcı bazlı).

---

## Sistem geliştirme: Neler yapılabilir?

### 1. Kısa vadeli (hemen eklenebilir)

| Öneri | Açıklama |
|-------|----------|
| **Etiket düzenleme** | Görsele tıklayınca başlık + etiketleri düzenleyebilme (şu an sadece eklerken başlık var). |
| **Pano düzenleme / silme** | Pano adı ve rengi değiştirme; panoyu silme (görseller “Genel”e veya başka panoya taşınabilir). |
| **Sıralama** | Tarihe veya başlığa göre sıralama seçeneği (yeniden eskiye / eskiyen yeniye / A–Z). |
| **Yedekleme / dışa aktarma** | Tüm görselleri ZIP veya klasör olarak dışa aktarma; isteğe bağlı “yedek al” butonu. |
| **Şifre / PIN** | Uygulama açılışında PIN veya biyometrik kilidi (yerel görselleri korur). |

### 2. Orta vadeli (özellikler)

| Öneri | Açıklama |
|-------|----------|
| **İsteğe bağlı bulut** | “Kendi Supabase’ini bağla” veya “iCloud/Google Drive’a yedekle” – görseller isteğe bağlı senkron. |
| **Çoklu cihaz (aynı hesap)** | Giriş aynı olsa bile görseller cihazda; istenirse “buluttan indir” ile diğer cihazdaki yedekten geri yükleme. |
| **Bildirimler** | Yeni paylaşım/görsel eklendiğinde kısa yerel bildirim (isteğe bağlı). |
| **Arama geliştirme** | Tarih aralığı, “şu panoda ara”, son aramalar. |
| **Thumbnail** | Çok sayıda görselde küçük önizleme ile daha hızlı liste (yerel dosyadan küçük kare üretme veya cache). |

### 3. Teknik ve bakım

| Öneri | Açıklama |
|-------|----------|
| **Kod ayrıştırma** | `App.tsx`’i ekranlara ve hook’lara bölme (örn. `hooks/useScreenshots.ts`, `screens/HomeScreen.tsx`). |
| **State yönetimi** | Büyüdükçe Context veya hafif bir store (Zustand vb.) ile state’i toplama. |
| **Test** | Kritik akışlar için birim test (giriş, yerel kaydetme, liste filtreleme). |
| **Erişilebilirlik** | Daha fazla `accessibilityLabel` / `accessibilityHint`; ekran okuyucu akışını iyileştirme. |
| **Performans** | FlatList `windowSize` / `maxToRenderPerBatch`; liste uzadıkça lazy loading. |

### 4. Gizlilik ve güvenlik

| Öneri | Açıklama |
|-------|----------|
| **Uygulama kilidi** | Açılışta PIN/parmak izi (yerel veri koruma). |
| **Şifre sıfırlama** | Supabase Auth ile “Şifremi unuttum” e-postası (zaten desteklenebilir). |
| **Veri silme** | Hesaptan çıkışta “Bu cihazdaki tüm görselleri sil” seçeneği. |

### 5. Kullanıcı deneyimi

| Öneri | Açıklama |
|-------|----------|
| **Karanlık / açık tema** | Sistem temasına uyum veya manuel tema seçimi. |
| **Çoklu dil** | TR/EN (i18n) ile dil seçimi. |
| **Onboarding** | İlk açılışta “Paylaş → GrabFind” ve “görseller cihazda kalır” kısa turu. |

---

## Öncelik önerisi (güncel)

**Önce yapılması mantıklı:**

1. **Kod ayrıştırma** – `App.tsx` çok büyük; ekranları (LoginScreen, PinScreen, HomeScreen) ve hook'ları (useScreenshots, useBoards, useAuth) ayırmak bakımı ve testi kolaylaştırır.
2. **Çıkışta veri silme** – Ayarlar/çıkış alanında "Bu cihazdaki tüm veriyi sil" seçeneği; gizlilik için net ve kullanıcı dostu.
3. **Thumbnail / performans** – Görsel sayısı artınca liste yavaşlayabilir; küçük önizleme veya FlatList `windowSize` / `maxToRenderPerBatch` ile iyileştirme.

**İsteğe bağlı (orta vadeli):** Biyometrik kilidi, isteğe bağlı bulut yedekleme, basit birim testler.

İstersen sıradaki adım olarak **kod ayrıştırma** veya **çıkışta veri silme** ile başlayabiliriz.
