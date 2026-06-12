# NANOBOT V2 — AI Prompt Galerisi + Görsel/Video Stüdyosu

Meigen.ai tarzı masonry prompt galerisi (TR/EN) + AI görsel/video üretim stüdyosu.

## Özellikler

| Özellik | Durum |
|---------|-------|
| Masonry prompt galerisi (koyu tema, meigen tarzı) | Hazır |
| Kart numaraları (#00001) + numara ile arama | Hazır |
| Çoklu görsel desteği (modal'da alternatif görseller) | Hazır |
| "Buna Benzer" önerileri | Hazır |
| Kategori kenar çubuğu (20+ kategori) | Hazır |
| Tek tıkla prompt kopyalama | Hazır |
| İki dillilik (TR/EN) | Yapılıyor |
| kie.ai görsel üretimi (model/format/çözünürlük seçimi) | Yolda |
| kie.ai img2img + görsel iyileştirme | Yolda |
| kie.ai video üretimi | Yolda |
| Kredi sistemi | Altyapı hazır |
| PayTR ödeme | Yolda |
| Netlify deploy | Yolda |

## Teknoloji

- **Next.js 16** (App Router, Turbopack) + **React 19**
- **Tailwind CSS v4** + özel galeri CSS'i
- **Supabase** (PostgreSQL, `banana_prompts` tablosu — 4600+ prompt arşivi)
- **Firebase Auth** (Google OAuth)
- **kie.ai** (görsel + video üretim API'si)
- **PayTR** (TL bazlı kredi satın alma)

## Hızlı Başlangıç

```bash
npm install
cp .env.example .env.local   # anahtarları doldurun
npm run dev
```

- `http://localhost:3000` — Ana sayfa (galeri)
- `http://localhost:3000/generate` — Görsel oluşturucu

## Ortam Değişkenleri

`.env.example` dosyasına bakın. Kritik olanlar:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
KIE_API_KEY=
PAYTR_MERCHANT_ID=
PAYTR_MERCHANT_KEY=
PAYTR_MERCHANT_SALT=
```

> Gerçek anahtarlar asla commit edilmez — `.gitignore` tüm `.env*` dosyalarını dışlar (`.env.example` hariç).

## Veri Kalitesi Kuralı

Galeride yalnızca **hem promptu hem çalışan görseli olan** kayıtlar gösterilir.
Görselsiz kayıtlar (≈2150 adet) gizlenir; ileride ayrı bir "Prompt Arşivi" görünümünde sunulabilir.

## Proje Yapısı

```
app/
  page.tsx            # Ana sayfa (Server Component, Supabase fetch)
  GalleryClient.tsx   # Meigen tarzı galeri (Client Component)
  gallery.css         # Galeri stilleri
  i18n.ts             # TR/EN sözlük
  generate/           # AI görsel oluşturucu
  api/                # API route'ları
src/
  data/prompts.ts     # Supabase fetch + veri temizleme + numara atama
  lib/                # supabase, firebase, credits, payment
```

## Lisans

MIT
