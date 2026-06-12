export type Lang = "tr" | "en";

export const dict = {
  tr: {
    siteTagline: "AI Prompt Galerisi",
    searchPlaceholder: "Prompt, başlık veya #numara ara…",
    generateBtn: "Görsel Oluştur",
    blog: "Blog",
    categories: "Kategoriler",
    promptImages: "prompt görseli",
    noResults: "Sonuç bulunamadı. Farklı bir arama veya kategori deneyin.",
    loadMore: "Daha Fazla Yükle",
    remaining: "kaldı",
    similar: "Buna Benzer",
    promptLabel: "Prompt",
    copied: "Kopyalandı!",
    copyPrompt: "Prompt'u Kopyala",
    imagesCount: "görsel",
    close: "Kapat",
    alternative: "Alternatif",
    promptImageAlt: "Prompt görseli",
  },
  en: {
    siteTagline: "AI Prompt Gallery",
    searchPlaceholder: "Search prompt, title or #number…",
    generateBtn: "Create Image",
    blog: "Blog",
    categories: "Categories",
    promptImages: "prompt images",
    noResults: "No results found. Try a different search or category.",
    loadMore: "Load More",
    remaining: "left",
    similar: "More Like This",
    promptLabel: "Prompt",
    copied: "Copied!",
    copyPrompt: "Copy Prompt",
    imagesCount: "images",
    close: "Close",
    alternative: "Alternative",
    promptImageAlt: "Prompt image",
  },
} as const;

export type DictKeys = keyof typeof dict.tr;

const EN_LABEL_OVERRIDES: Record<string, string> = {
  "": "All",
  "3d": "3D",
  "awesome-gpt": "Awesome GPT",
  christmas: "Christmas Cards",
};

// CATEGORY_MAP slug'indan Ingilizce kategori adi uretir (kebab-case -> Title Case)
export function slugToEnLabel(slug: string): string {
  if (slug in EN_LABEL_OVERRIDES) return EN_LABEL_OVERRIDES[slug];
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
