import { useCallback, useEffect, useState } from "react";
import { cateringApi } from "../../api/client";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useTheme } from "../../context/ThemeContext";

const COPY = {
  en: {
    title: "Planning Tips & Catering Stories",
    intro:
      "Practical ideas, menu perspectives, and behind-the-scenes stories to help you plan a gathering worth remembering.",
    featured: "Featured Story",
    latest: "Latest Stories",
    related: "More from GistyKitchen",
    back: "Back to all stories",
    loading: "Loading stories...",
    loadError: "Unable to load stories.",
    retry: "Try again",
    empty: "No stories have been published yet. Please check back soon.",
    read: "Read story",
    requestQuote: "Request a Quote",
    published: "Published",
    minRead: "min read",
    share: "Copy link",
    copied: "Link copied",
  },
  sw: {
    title: "Vidokezo vya Upangaji na Hadithi za Upishi",
    intro:
      "Mawazo ya vitendo, mitazamo ya menyu, na simulizi za nyuma ya pazia kukusaidia kupanga hafla ya kukumbukwa.",
    featured: "Hadithi Maalum",
    latest: "Hadithi za Hivi Karibuni",
    related: "Zaidi kutoka GistyKitchen",
    back: "Rudi kwenye hadithi zote",
    loading: "Inapakia hadithi...",
    loadError: "Imeshindikana kupakia hadithi.",
    retry: "Jaribu tena",
    empty: "Bado hakuna hadithi zilizochapishwa. Tafadhali tembelea tena baadaye.",
    read: "Soma hadithi",
    requestQuote: "Omba Makadirio",
    published: "Imechapishwa",
    minRead: "dak. za kusoma",
    share: "Nakili kiungo",
    copied: "Kiungo kimenakiliwa",
  },
};

function extractPosts(response) {
  if (Array.isArray(response)) return response;
  for (const key of ["results", "items", "data"]) {
    if (Array.isArray(response?.[key])) return response[key];
  }
  throw new Error("The blog API returned an invalid article list.");
}

function formatPublishedDate(value, locale) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function estimateReadingMinutes(post) {
  const words = [post?.title, post?.summary, post?.content]
    .filter(Boolean)
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

function getPostTopic(post, fallbackLabel) {
  const raw =
    post?.category_name ||
    post?.category ||
    post?.tag ||
    post?.topic ||
    post?.service_label ||
    "";
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  if (typeof raw === "object" && raw?.name) return String(raw.name).trim();
  return fallbackLabel;
}

export default function BlogPage({ onBookInquiry, onNavigate }) {
  const { publicLang, tp } = usePublicLanguage();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const lang = publicLang === "sw" ? "sw" : "en";
  const locale = lang === "sw" ? "sw-KE" : "en-KE";
  const copy = COPY[lang];

  const [posts, setPosts] = useState([]);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await cateringApi.listBlogPosts();
      setPosts(extractPosts(response));
    } catch (loadError) {
      setError(loadError?.message || copy.loadError);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [copy.loadError]);

  useEffect(() => {
    queueMicrotask(loadPosts);
  }, [loadPosts]);

  useEffect(() => {
    if (selectedPostId !== null) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [selectedPostId]);

  const activePost = posts.find((post) => post.id === selectedPostId) || null;
  const featuredPost = posts[0] || null;
  const gridPosts = posts.slice(1);
  const relatedPosts = activePost
    ? posts.filter((post) => post.id !== activePost.id).slice(0, 3)
    : [];

  function handleInquiryFromPost(title) {
    if (typeof onBookInquiry === "function") {
      onBookInquiry(title);
    } else if (typeof onNavigate === "function") {
      onNavigate("contact");
    }
  }

  async function handleCopyLink(postId) {
    try {
      const shareUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}${window.location.pathname}#post-${postId}`
          : `#post-${postId}`;
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopiedId(postId);
      setTimeout(() => {
        setCopiedId((prev) => (prev === postId ? null : prev));
      }, 2000);
    } catch {
      setCopiedId(null);
    }
  }

  const hasInquiryHandler =
    typeof onBookInquiry === "function" || typeof onNavigate === "function";

  const cardSurfaceStyle = {
    backgroundColor: isDark ? "#3A3A3A" : "#ffffff",
    borderColor: isDark ? "#4B5563" : "#f1f5f9",
    boxShadow: isDark
      ? "0 4px 10px -2px rgba(0, 0, 0, 0.35)"
      : "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)",
  };

  const bottomFadeStyle = {
    background: isDark
      ? "linear-gradient(to bottom, rgba(58, 58, 58, 0) 0%, #3A3A3A 100%)"
      : "linear-gradient(to bottom, rgba(255, 255, 255, 0) 0%, #ffffff 100%)",
  };

  const bodySurfaceStyle = {
    backgroundColor: isDark ? "#3A3A3A" : "#ffffff",
  };

  const actionsSurfaceStyle = {
    backgroundColor: isDark ? "#3A3A3A" : "#ffffff",
    borderColor: isDark ? "#4B5563" : "#f1f5f9",
  };

  const cardInteractionClass =
    "group relative flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#f59e0b] hover:shadow-[0_0_0_2px_#f59e0b,0_12px_20px_-8px_rgba(0,0,0,0.18)] cursor-pointer";

  const imagePlaceholderStyle = {
    background: isDark
      ? "linear-gradient(135deg, #d97706, #b45309)"
      : "linear-gradient(135deg, #f59e0b, #ec6408)",
  };

  function renderCard(post) {
    const imageUrl = post.resolved_image_url || post.image;
    const publishedDate = formatPublishedDate(post.created_at, locale);
    const topic = getPostTopic(post, copy.featured);

    return (
      <article
        key={post.id}
        onClick={() => setSelectedPostId(post.id)}
        style={cardSurfaceStyle}
        className={cardInteractionClass}
      >
        <div
          className="relative z-[1] w-full shrink-0 overflow-hidden aspect-[4/3]"
          style={{ backgroundColor: isDark ? "#2B2B2B" : "#f1f5f9" }}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={post.title}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full" style={imagePlaceholderStyle} />
          )}
          <div
            aria-hidden="true"
            style={bottomFadeStyle}
            className="pointer-events-none absolute right-0 bottom-0 left-0 z-[5] h-6"
          />
        </div>

        <div
          style={bodySurfaceStyle}
          className="relative z-10 flex min-w-0 flex-grow flex-col gap-1.5 px-2.5 sm:px-4 pt-2 sm:pt-3 pb-2 sm:pb-3"
        >
          <div className="flex w-full items-center justify-between gap-1.5 sm:gap-2 text-[9px] sm:text-[0.7rem] min-w-0">
            <span
              className="font-extrabold uppercase tracking-wider break-words min-w-0 truncate"
              style={{ color: "#f59e0b" }}
            >
              {topic}
            </span>
            <span
              className="shrink-0"
              style={{ color: isDark ? "#94a3b8" : "#64748b" }}
            >
              {estimateReadingMinutes(post)} {copy.minRead}
            </span>
          </div>

          <h3
            style={{ color: isDark ? "#f8fafc" : "#1e293b" }}
            className="text-[11px] sm:text-sm md:text-base leading-snug font-bold whitespace-normal break-words transition-colors duration-200 group-hover:text-[#f59e0b] line-clamp-2"
          >
            {post.title}
          </h3>

          {post.summary && (
            <p
              style={{ color: isDark ? "#cbd5e1" : "#475569" }}
              className="text-[10px] sm:text-xs leading-relaxed whitespace-normal break-words line-clamp-2"
            >
              {post.summary}
            </p>
          )}

          {publishedDate && (
            <div
              className="mt-auto pt-1.5 text-[9px] sm:text-[0.7rem] truncate"
              style={{ color: isDark ? "#94a3b8" : "#64748b" }}
            >
              <time dateTime={post.created_at}>{publishedDate}</time>
            </div>
          )}
        </div>

        <div
          style={actionsSurfaceStyle}
          className="relative z-[100] flex gap-2 px-2.5 sm:px-4 pt-1.5 pb-2.5 sm:pt-2 sm:pb-3"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedPostId(post.id);
            }}
            style={{
              backgroundColor: isDark ? "#2B2B2B" : "#f1f5f9",
              borderColor: isDark ? "#52525b" : "#e2e8f0",
              color: isDark ? "#e2e8f0" : "#475569",
            }}
            className="flex flex-1 items-center justify-center rounded-lg border px-2 sm:px-2.5 py-1.5 text-[10px] sm:text-[0.7rem] font-semibold transition-all duration-200 hover:-translate-y-px hover:opacity-90 whitespace-normal break-words leading-tight text-center"
          >
            {copy.read}
          </button>
        </div>
      </article>
    );
  }

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-6 sm:py-10 md:py-14"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8 md:space-y-10 min-w-0">
        {!activePost && (
          <header
            className="rounded-2xl border p-4 sm:p-6 md:p-8 min-w-0"
            style={{
              backgroundColor: "var(--gk-white)",
              borderColor: "var(--gk-border)",
            }}
          >
            <div className="min-w-0 max-w-2xl space-y-2 sm:space-y-2.5">
              <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
                {tp("blogTitle") !== "blogTitle"
                  ? tp("blogTitle")
                  : copy.title}
              </h1>
              <p
                className="text-[11px] sm:text-sm md:text-base leading-relaxed break-words"
                style={{ color: "var(--gk-text-muted)" }}
              >
                {copy.intro}
              </p>
            </div>
          </header>
        )}

        {loading ? (
          <p role="status" className="gk-surface-card p-6 text-sm">
            {copy.loading}
          </p>
        ) : error ? (
          <div role="alert" className="gk-surface-card space-y-3 p-4 sm:p-6 text-sm">
            <p className="break-words">{error || copy.loadError}</p>
            <button
              type="button"
              onClick={loadPosts}
              className="gk-btn gk-btn-red cursor-pointer"
            >
              {copy.retry}
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div
            className="rounded-2xl border p-6 sm:p-8 md:p-10 text-center"
            style={{
              backgroundColor: "var(--gk-white)",
              borderColor: "var(--gk-border)",
            }}
          >
            <p className="text-[11px] sm:text-sm leading-relaxed break-words">
              {copy.empty}
            </p>
          </div>
        ) : activePost ? (
          <div className="space-y-8 sm:space-y-10 min-w-0">
            <article
              className="overflow-hidden rounded-2xl border min-w-0"
              style={{
                backgroundColor: "var(--gk-white)",
                borderColor: "var(--gk-border)",
              }}
            >
              <div className="p-4 sm:p-6 md:p-8">
                <div className="mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedPostId(null)}
                    className="gk-btn gk-btn-surface cursor-pointer"
                  >
                    <span aria-hidden="true">&larr;</span>
                    {copy.back}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyLink(activePost.id)}
                    className="gk-btn gk-btn-surface cursor-pointer"
                  >
                    {copiedId === activePost.id ? copy.copied : copy.share}
                  </button>
                </div>

                <div className="mx-auto max-w-3xl space-y-3 sm:space-y-3.5 min-w-0">
                  <div
                    className="flex flex-wrap items-center gap-2 sm:gap-2.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider"
                    style={{ color: "var(--gk-red)" }}
                  >
                    <span className="break-words">
                      {getPostTopic(activePost, copy.featured)}
                    </span>
                    <span
                      aria-hidden="true"
                      style={{ color: "var(--gk-text-muted)" }}
                    >
                      &bull;
                    </span>
                    <span style={{ color: "var(--gk-text-muted)" }}>
                      {estimateReadingMinutes(activePost)} {copy.minRead}
                    </span>
                  </div>

                  <h2
                    className="text-xl sm:text-2xl md:text-3xl font-black leading-tight break-words"
                    style={{ fontFamily: "var(--gk-font-body)" }}
                  >
                    {activePost.title}
                  </h2>

                  {formatPublishedDate(activePost.created_at, locale) && (
                    <time
                      dateTime={activePost.created_at}
                      className="block text-[11px] sm:text-xs md:text-sm"
                      style={{ color: "var(--gk-text-muted)" }}
                    >
                      {copy.published}{" "}
                      {formatPublishedDate(activePost.created_at, locale)}
                    </time>
                  )}

                  {activePost.summary && (
                    <p
                      className="border-l-4 pl-3 sm:pl-4 text-xs sm:text-sm md:text-base leading-relaxed break-words"
                      style={{
                        borderColor: "var(--gk-red)",
                        color: "var(--gk-text-muted)",
                      }}
                    >
                      {activePost.summary}
                    </p>
                  )}
                </div>
              </div>

              {(activePost.resolved_image_url || activePost.image) && (
                <div className="mx-auto max-w-3xl px-4 sm:px-6 md:px-8">
                  <div className="aspect-[16/9] max-h-72 sm:max-h-80 md:max-h-96 w-full overflow-hidden rounded-xl">
                    <img
                      src={activePost.resolved_image_url || activePost.image}
                      alt={activePost.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              )}

              <div className="mx-auto max-w-3xl space-y-6 sm:space-y-8 px-4 py-6 sm:px-6 sm:py-8 md:px-8 md:py-10">
                <div className="whitespace-pre-line text-xs sm:text-sm md:text-base leading-6 sm:leading-7 md:leading-8 break-words">
                  {activePost.content}
                </div>

                {hasInquiryHandler && (
                  <div
                    className="flex flex-col gap-3 rounded-xl border p-3.5 sm:p-4 md:p-5 sm:flex-row sm:items-center sm:justify-between"
                    style={{
                      backgroundColor: "var(--gk-surface)",
                      borderColor: "var(--gk-border)",
                    }}
                  >
                    <p className="text-xs sm:text-sm font-semibold break-words min-w-0">
                      {activePost.title}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleInquiryFromPost(activePost.title)}
                      className="gk-btn gk-btn-red cursor-pointer shrink-0 w-full sm:w-auto"
                    >
                      {tp("homeBookCta") !== "homeBookCta"
                        ? tp("homeBookCta")
                        : copy.requestQuote}
                    </button>
                  </div>
                )}
              </div>
            </article>

            {relatedPosts.length > 0 && (
              <section aria-label={copy.related} className="space-y-3 sm:space-y-4">
                <h2
                  className="text-base sm:text-lg md:text-xl font-extrabold"
                  style={{ fontFamily: "var(--gk-font-body)" }}
                >
                  {copy.related}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5 min-w-0">
                  {relatedPosts.map((post) => (
                    <div key={post.id} className="min-w-0 h-full [&>*]:h-full">
                      {renderCard(post)}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8 md:space-y-10 min-w-0">
            {featuredPost && (
              <section aria-label={copy.featured} className="min-w-0">
                <article
                  onClick={() => setSelectedPostId(featuredPost.id)}
                  style={cardSurfaceStyle}
                  className={`${cardInteractionClass} md:grid md:grid-cols-12`}
                >
                  <div
                    className="relative z-[1] w-full shrink-0 overflow-hidden md:col-span-6 lg:col-span-5"
                    style={{
                      backgroundColor: isDark ? "#2B2B2B" : "#f1f5f9",
                      minHeight: "11rem",
                    }}
                  >
                    {featuredPost.resolved_image_url || featuredPost.image ? (
                      <img
                        src={featuredPost.resolved_image_url || featuredPost.image}
                        alt={featuredPost.title}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full" style={imagePlaceholderStyle} />
                    )}
                    <div
                      aria-hidden="true"
                      style={bottomFadeStyle}
                      className="pointer-events-none absolute right-0 bottom-0 left-0 z-[5] h-6 md:hidden"
                    />
                  </div>

                  <div
                    style={bodySurfaceStyle}
                    className="relative z-10 flex min-w-0 flex-grow flex-col gap-2 sm:gap-3 p-3.5 sm:p-5 md:p-6 md:col-span-6 lg:col-span-7 md:justify-center"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider">
                      <span
                        className="rounded-md px-2 py-0.5 text-white break-words"
                        style={{
                          background:
                            "linear-gradient(135deg, #f59e0b, #ec6408)",
                        }}
                      >
                        {copy.featured}
                      </span>
                      <span style={{ color: isDark ? "#94a3b8" : "#64748b" }}>
                        {estimateReadingMinutes(featuredPost)} {copy.minRead}
                      </span>
                    </div>

                    {formatPublishedDate(featuredPost.created_at, locale) && (
                      <time
                        dateTime={featuredPost.created_at}
                        className="text-[10px] sm:text-xs"
                        style={{ color: isDark ? "#94a3b8" : "#64748b" }}
                      >
                        {copy.published}{" "}
                        {formatPublishedDate(featuredPost.created_at, locale)}
                      </time>
                    )}

                    <h2
                      style={{ color: isDark ? "#f8fafc" : "#1e293b" }}
                      className="text-base sm:text-xl md:text-2xl font-bold leading-snug break-words transition-colors duration-200 group-hover:text-[#f59e0b]"
                    >
                      {featuredPost.title}
                    </h2>

                    {featuredPost.summary && (
                      <p
                        className="line-clamp-3 text-[11px] sm:text-sm leading-relaxed break-words"
                        style={{ color: isDark ? "#cbd5e1" : "#475569" }}
                      >
                        {featuredPost.summary}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPostId(featuredPost.id);
                      }}
                      className="mt-1 flex w-fit items-center justify-center rounded-lg px-3 py-1.5 text-[10px] sm:text-xs font-semibold text-white shadow-sm shadow-orange-500/15 transition-all duration-200 hover:-translate-y-px hover:shadow-md hover:shadow-orange-500/25"
                      style={{
                        background: "linear-gradient(135deg, #f59e0b, #ec6408)",
                      }}
                    >
                      {copy.read}
                    </button>
                  </div>
                </article>
              </section>
            )}

            {gridPosts.length > 0 && (
              <section aria-label={copy.latest} className="space-y-3 sm:space-y-4 min-w-0">
                <div className="flex items-center justify-between gap-3 sm:gap-4">
                  <h2
                    className="text-base sm:text-lg md:text-xl font-extrabold"
                    style={{ fontFamily: "var(--gk-font-body)" }}
                  >
                    {copy.latest}
                  </h2>
                  <span
                    className="text-[11px] sm:text-xs font-bold tabular-nums"
                    style={{ color: "var(--gk-text-muted)" }}
                  >
                    {gridPosts.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5 min-w-0">
                  {gridPosts.map((post) => (
                    <div key={post.id} className="min-w-0 h-full [&>*]:h-full">
                      {renderCard(post)}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}