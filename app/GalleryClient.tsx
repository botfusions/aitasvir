"use client";

import { useMemo, useState, useCallback, useEffect } from "react";
import Link from "next/link";
import type { Prompt } from "@/src/data/prompts";
import { CATEGORIES, CATEGORY_MAP } from "@/src/data/prompts";
import { dict, slugToEnLabel, type Lang } from "./i18n";
import "./gallery.css";

const PAGE_SIZE = 30;

function formatNum(n?: number) {
  if (!n && n !== 0) return "";
  return "#" + String(n).padStart(5, "0");
}

function validImages(p: Prompt): string[] {
  return (p.images || []).filter(
    (u) => typeof u === "string" && (u.startsWith("http") || u.startsWith("/"))
  );
}

export default function GalleryClient({ initialPrompts }: { initialPrompts: Prompt[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Tümü");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<Prompt | null>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [copied, setCopied] = useState(false);
  const [lang, setLang] = useState<Lang>("tr");

  useEffect(() => {
    const saved = localStorage.getItem("lang");
    if (saved === "en" || saved === "tr") setLang(saved);
  }, []);

  const changeLang = useCallback((l: Lang) => {
    setLang(l);
    localStorage.setItem("lang", l);
  }, []);

  const t = dict[lang];
  const catLabel = useCallback(
    (cat: string) => (lang === "tr" ? cat : slugToEnLabel(CATEGORY_MAP[cat] ?? cat)),
    [lang]
  );

  // Sadece hem promptu hem calisan gorseli olan kayitlar galeride gosterilir
  const usable = useMemo(
    () =>
      initialPrompts.filter(
        (p) => p.hasWorkingImage && p.prompt && p.prompt.trim().length > 0 && validImages(p).length > 0
      ),
    [initialPrompts]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of CATEGORIES) {
      const tag = CATEGORY_MAP[cat];
      counts[cat] = tag
        ? usable.filter((p) => p.categories?.includes(tag)).length
        : usable.length;
    }
    return counts;
  }, [usable]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const tag = CATEGORY_MAP[category];
    return usable.filter((p) => {
      if (tag && !p.categories?.includes(tag)) return false;
      if (!q) return true;
      const numQuery = q.replace("#", "");
      if (/^\d+$/.test(numQuery) && String(p.displayNumber).includes(numQuery)) return true;
      return (
        p.title?.toLowerCase().includes(q) ||
        p.prompt?.toLowerCase().includes(q) ||
        p.author?.toLowerCase().includes(q)
      );
    });
  }, [usable, search, category]);

  const similar = useMemo(() => {
    if (!selected) return [];
    const tags = selected.categories || [];
    return usable
      .filter((p) => p.id !== selected.id && p.categories?.some((c) => tags.includes(c)))
      .slice(0, 6);
  }, [selected, usable]);

  const openModal = useCallback((p: Prompt) => {
    setSelected(p);
    setActiveImg(0);
    setCopied(false);
  }, []);

  const closeModal = useCallback(() => setSelected(null), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [closeModal]);

  useEffect(() => {
    document.body.style.overflow = selected ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selected]);

  const copyPrompt = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* pano erisimi reddedildi */
    }
  }, []);

  const shown = filtered.slice(0, visible);
  const selectedImages = selected ? validImages(selected) : [];

  return (
    <div className="gpage">
      <header className="gheader">
        <Link className="glogo" href="/">
          AITASVİR<span>&nbsp;&middot;&nbsp;{t.siteTagline}</span>
        </Link>
        <div className="gsearch-wrap">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <path d="M10.5 6.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" stroke="currentColor" strokeWidth="1.4" />
            <path d="M13 13l-3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            className="gsearch"
            type="search"
            placeholder={t.searchPlaceholder}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisible(PAGE_SIZE);
            }}
          />
        </div>
        <div className="gheader-actions">
          <Link className="gbtn gbtn-primary" href="/generate">
            {t.generateBtn}
          </Link>
          <Link className="gbtn" href="/blog">
            {t.blog}
          </Link>
          <div className="glang-toggle">
            <button
              className={`glang-btn${lang === "tr" ? " active" : ""}`}
              onClick={() => changeLang("tr")}
            >
              TR
            </button>
            <button
              className={`glang-btn${lang === "en" ? " active" : ""}`}
              onClick={() => changeLang("en")}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      <aside className="gsidebar">
        <div className="gside-label">{t.categories}</div>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`gside-item${category === cat ? " active" : ""}`}
            onClick={() => {
              setCategory(cat);
              setVisible(PAGE_SIZE);
            }}
          >
            {catLabel(cat)}
            <span className="gcount">{categoryCounts[cat]}</span>
          </button>
        ))}
      </aside>

      <main className="gmain">
        <div className="gstats">
          <strong>{filtered.length.toLocaleString(lang === "tr" ? "tr-TR" : "en-US")}</strong> {t.promptImages}
        </div>

        {shown.length === 0 ? (
          <div className="gempty">{t.noResults}</div>
        ) : (
          <div className="gmasonry">
            {shown.map((p) => {
              const imgs = validImages(p);
              return (
                <div
                  key={p.id}
                  className="gcard"
                  role="button"
                  tabIndex={0}
                  onClick={() => openModal(p)}
                  onKeyDown={(e) => e.key === "Enter" && openModal(p)}
                >
                  <span className="gnum-badge">{formatNum(p.displayNumber)}</span>
                  {imgs.length > 1 && (
                    <span className="gmulti-badge">
                      <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                        <rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
                        <path d="M1 8V2.5A1.5 1.5 0 0 1 2.5 1H8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                      </svg>
                      {imgs.length}
                    </span>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgs[0]} alt={p.title || t.promptImageAlt} loading="lazy" decoding="async"
                    onError={(e) => {
                      (e.currentTarget.closest(".gcard") as HTMLElement).style.display = "none";
                    }}
                  />
                  <div className="gcard-overlay">
                    <div className="gcard-overlay-title">{p.title}</div>
                    <div className="gcard-overlay-prompt">{p.prompt?.slice(0, 160)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {visible < filtered.length && (
          <div className="gload-wrap">
            <button className="gload-btn" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
              {t.loadMore} ({(filtered.length - visible).toLocaleString(lang === "tr" ? "tr-TR" : "en-US")} {t.remaining})
            </button>
          </div>
        )}
      </main>

      {selected && (
        <div className="gmodal-backdrop" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="gmodal">
            <button className="gmodal-close" onClick={closeModal} aria-label={t.close}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>

            <div className="gmodal-img-side">
              <div className="gmodal-img-main">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={selectedImages[activeImg]} alt={selected.title || ""} />
              </div>
              {selectedImages.length > 1 && (
                <div className="gmodal-thumbs">
                  {selectedImages.map((img, i) => (
                    <button
                      key={img}
                      className={`gmodal-thumb${i === activeImg ? " active" : ""}`}
                      onClick={() => setActiveImg(i)}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt={`${t.alternative} ${i + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="gmodal-info">
              <div className="gmodal-header">
                <div className="gmodal-num">{formatNum(selected.displayNumber)}</div>
                <div className="gmodal-title">{selected.title}</div>
                <div className="gmodal-badges">
                  {selected.author && <span className="gbadge">{selected.author}</span>}
                  {(selected as any).model && <span className="gbadge">{(selected as any).model}</span>}
                  {selectedImages.length > 1 && (
                    <span className="gbadge">{selectedImages.length} {t.imagesCount}</span>
                  )}
                </div>
              </div>
              <div className="gmodal-prompt-label">{t.promptLabel}</div>
              <div className="gmodal-prompt-scroll">
                <pre className="gmodal-prompt-text">{selected.prompt}</pre>
                {similar.length > 0 && (
                  <>
                    <div className="gmodal-prompt-label" style={{ padding: "16px 0 8px" }}>
                      {t.similar}
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                      {similar.map((s) => (
                        <div
                          key={s.id}
                          style={{ borderRadius: 8, overflow: "hidden", cursor: "pointer", aspectRatio: "1" }}
                          onClick={() => openModal(s)}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={validImages(s)[0]}
                            alt={s.title || ""}
                            loading="lazy"
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <div className="gmodal-footer">
                <button
                  className={`gcopy-btn${copied ? " copied" : ""}`}
                  onClick={() => copyPrompt(selected.prompt)}
                >
                  {copied ? t.copied : t.copyPrompt}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
