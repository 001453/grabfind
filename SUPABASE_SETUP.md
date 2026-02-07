# GrabFind - Supabase Kurulumu

Bulut senkronizasyonu için Supabase projesi oluşturmanız gerekiyor.

## 1. Supabase Projesi Oluştur

1. [supabase.com](https://supabase.com) adresine gidin
2. "Start your project" ile ücretsiz hesap oluşturun
3. "New Project" ile yeni proje oluşturun
4. Region seçin, şifre belirleyin

## 2. API Anahtarlarını Alın

1. Sol menüden **Settings** > **API**
2. **Project URL** ve **anon public** key'i kopyalayın

## 3. Environment Variables

Proje kökünde `.env.local` dosyası oluşturun:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

`.env.local.example` dosyasını referans alabilirsiniz.

## 4. Veritabanı Şeması (zorunlu – mobil “Pano oluşturulamadı” hatası bunu yapmadan gelir)

1. Supabase Dashboard > **SQL Editor**
2. Proje kökündeki `supabase/migrations/20250206_initial.sql` dosyasının **tüm içeriğini** kopyalayıp SQL Editor’e yapıştırın
3. **Run** ile çalıştırın (boards ve screenshots tabloları oluşur)

## 5. Storage Bucket (zorunlu – galeriden ekle / SS yükleme bunu gerektirir)

1. Supabase Dashboard > **Storage**
2. **New bucket** tıklayın
3. Bucket adı: **screenshots**
4. **Public bucket** işaretleyin
5. **Create**

### Storage Policies (opsiyonel - güvenlik için)

Storage > screenshots > Policies:

- **INSERT**: `auth.role() = 'authenticated'`
- **SELECT**: `true` (public read)
- **DELETE**: `auth.uid()::text = (storage.foldername(name))[1]`

## 6. Auth Ayarları (opsiyonel)

- **Settings** > **Authentication** > **Providers**: Email açık
- Email confirmation: İsterseniz kapatabilirsiniz (geliştirme için)

## Sonuç

`.env.local` ekleyip uygulamayı yeniden başlattığınızda "Giriş Yap" butonu görünecek. Kayıt olup giriş yaptığınızda verileriniz bulutta senkronize olacak.
