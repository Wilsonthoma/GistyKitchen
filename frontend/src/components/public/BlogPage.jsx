import { useCallback, useEffect, useState } from "react";
import { cateringApi } from "../../api/client";
import { usePublicLanguage } from "../../context/PublicLanguageContext";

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

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-6 lg:px-8"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-6xl space-y-8">
        {!activePost && (
          <header
            className="rounded-2xl border p-6 sm:p-8"
            style={{
              backgroundColor: "var(--gk-white)",
              borderColor: "var(--gk-border)",
            }}
          >
            <div className="min-w-0 max-w-2xl space-y-2.5">
              <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
                {tp("blogTitle") !== "blogTitle"
                  ? tp("blogTitle")
                  : copy.title}
              </h1>
              <p
                className="text-sm leading-relaxed sm:text-base"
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
          <div role="alert" className="gk-surface-card space-y-3 p-6 text-sm">
            <p>{error || copy.loadError}</p>
            <button
              type="button"
              onClick={loadPosts}
              className="gk-btn gk-btn-red"
            >
              {copy.retry}
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div
            className="rounded-2xl border p-8 text-center sm:p-10"
            style={{
              backgroundColor: "var(--gk-white)",
              borderColor: "var(--gk-border)",
            }}
          >
            <p className="text-sm leading-relaxed">{copy.empty}</p>
          </div>
        ) : activePost ? (
          <div className="space-y-10">
            <article
              className="overflow-hidden rounded-2xl border"
              style={{
                backgroundColor: "var(--gk-white)",
                borderColor: "var(--gk-border)",
              }}
            >
              <div className="p-5 sm:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedPostId(null)}
                    className="gk-btn gk-btn-surface text-xs py-2 px-3.5 cursor-pointer"
                  >
                    <span aria-hidden="true">&larr;</span>
                    {copy.back}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyLink(activePost.id)}
                    className="gk-btn gk-btn-surface text-xs py-2 px-3.5 cursor-pointer"
                  >
                    {copiedId === activePost.id ? copy.copied : copy.share}
                  </button>
                </div>

                <div className="mx-auto max-w-3xl space-y-3.5">
                  <div
                    className="flex flex-wrap items-center gap-2.5 text-xs font-bold uppercase tracking-wider"
                    style={{ color: "var(--gk-red)" }}
                  >
                    <span>{getPostTopic(activePost, copy.featured)}</span>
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
                    className="text-2xl font-black leading-tight break-words sm:text-3xl"
                    style={{ fontFamily: "var(--gk-font-body)" }}
                  >
                    {activePost.title}
                  </h2>

                  {formatPublishedDate(activePost.created_at, locale) && (
                    <time
                      dateTime={activePost.created_at}
                      className="block text-xs sm:text-sm"
                      style={{ color: "var(--gk-text-muted)" }}
                    >
                      {copy.published}{" "}
                      {formatPublishedDate(activePost.created_at, locale)}
                    </time>
                  )}

                  {activePost.summary && (
                    <p
                      className="border-l-4 pl-4 text-sm leading-relaxed sm:text-base"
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
                <div className="mx-auto max-w-3xl px-5 sm:px-8">
                  <div className="aspect-[16/9] max-h-80 w-full overflow-hidden rounded-xl sm:max-h-96">
                    <img
                      src={activePost.resolved_image_url || activePost.image}
                      alt={activePost.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              )}

              <div className="mx-auto max-w-3xl space-y-8 px-5 py-7 sm:px-8 sm:py-10">
                <div className="whitespace-pre-line text-sm leading-7 break-words sm:text-base sm:leading-8">
                  {activePost.content}
                </div>

                {hasInquiryHandler && (
                  <div
                    className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                    style={{
                      backgroundColor: "var(--gk-surface)",
                      borderColor: "var(--gk-border)",
                    }}
                  >
                    <p className="text-sm font-semibold">{activePost.title}</p>
                    <button
                      type="button"
                      onClick={() => handleInquiryFromPost(activePost.title)}
                      className="gk-btn gk-btn-red text-xs py-2 px-4 shrink-0 cursor-pointer"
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
              <section aria-label={copy.related} className="space-y-4">
                <h2
                  className="text-lg font-extrabold sm:text-xl"
                  style={{ fontFamily: "var(--gk-font-body)" }}
                >
                  {copy.related}
                </h2>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedPosts.map((post) => {
                    const img = post.resolved_image_url || post.image;
                    return (
                      <article
                        key={post.id}
                        className="gk-card flex min-w-0 flex-col overflow-hidden rounded-2xl border"
                        style={{
                          backgroundColor: "var(--gk-white)",
                          borderColor: "var(--gk-border)",
                        }}
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden">
                          {img ? (
                            <img
                              src={img}
                              alt={post.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                            />
                          ) : (
                            <div
                              aria-hidden="true"
                              className="h-full w-full"
                              style={{
                                background:
                                  "linear-gradient(135deg, var(--gk-red-soft), var(--gk-surface))",
                              }}
                            />
                          )}
                        </div>
                        <div className="flex flex-1 flex-col items-start gap-2.5 p-4 sm:p-5">
                          <span
                            className="text-[11px] font-extrabold uppercase tracking-wider"
                            style={{ color: "var(--gk-red)" }}
                          >
                            {getPostTopic(post, copy.featured)}
                          </span>
                          <h3 className="text-base font-extrabold leading-snug break-words">
                            {post.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => setSelectedPostId(post.id)}
                            className="gk-btn gk-btn-surface mt-auto text-xs py-1.5 px-3.5 cursor-pointer"
                          >
                            {copy.read}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {featuredPost && (
              <section aria-label={copy.featured}>
                <article
                  className="gk-card grid min-w-0 overflow-hidden rounded-2xl border md:grid-cols-12"
                  style={{
                    backgroundColor: "var(--gk-white)",
                    borderColor: "var(--gk-border)",
                  }}
                >
                  <div className="md:col-span-6 lg:col-span-5 overflow-hidden">
                    {featuredPost.resolved_image_url || featuredPost.image ? (
                      <div className="aspect-[4/3] h-full max-h-64 w-full sm:max-h-72 md:max-h-80">
                        <img
                          src={
                            featuredPost.resolved_image_url ||
                            featuredPost.image
                          }
                          alt={featuredPost.title}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="aspect-[4/3] max-h-64 w-full sm:max-h-72 md:max-h-80"
                        style={{
                          background:
                            "linear-gradient(135deg, var(--gk-red-soft), var(--gk-surface))",
                        }}
                      />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col items-start justify-center gap-3 p-5 sm:p-7 md:col-span-6 lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
                      <span
                        className="rounded-full px-3 py-1"
                        style={{
                          backgroundColor: "var(--gk-red-soft)",
                          color: "var(--gk-red)",
                        }}
                      >
                        {copy.featured}
                      </span>
                      <span style={{ color: "var(--gk-text-muted)" }}>
                        {estimateReadingMinutes(featuredPost)} {copy.minRead}
                      </span>
                    </div>

                    {formatPublishedDate(featuredPost.created_at, locale) && (
                      <time
                        dateTime={featuredPost.created_at}
                        className="text-xs"
                        style={{ color: "var(--gk-text-muted)" }}
                      >
                        {copy.published}{" "}
                        {formatPublishedDate(featuredPost.created_at, locale)}
                      </time>
                    )}

                    <h2
                      className="text-xl font-black leading-tight break-words sm:text-2xl"
                      style={{ fontFamily: "var(--gk-font-body)" }}
                    >
                      {featuredPost.title}
                    </h2>

                    <p
                      className="line-clamp-3 text-sm leading-relaxed"
                      style={{ color: "var(--gk-text-muted)" }}
                    >
                      {featuredPost.summary}
                    </p>

                    <button
                      type="button"
                      onClick={() => setSelectedPostId(featuredPost.id)}
                      className="gk-btn gk-btn-red mt-1 text-xs py-2 px-4 cursor-pointer"
                    >
                      {copy.read}
                    </button>
                  </div>
                </article>
              </section>
            )}

            {gridPosts.length > 0 && (
              <section aria-label={copy.latest} className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2
                    className="text-lg font-extrabold sm:text-xl"
                    style={{ fontFamily: "var(--gk-font-body)" }}
                  >
                    {copy.latest}
                  </h2>
                  <span
                    className="text-xs font-bold"
                    style={{ color: "var(--gk-text-muted)" }}
                  >
                    {gridPosts.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {gridPosts.map((post) => {
                    const imageUrl = post.resolved_image_url || post.image;
                    const publishedDate = formatPublishedDate(
                      post.created_at,
                      locale
                    );
                    const topic = getPostTopic(post, copy.featured);

                    return (
                      <article
                        key={post.id}
                        className="gk-card flex min-w-0 flex-col overflow-hidden rounded-2xl border"
                        style={{
                          backgroundColor: "var(--gk-white)",
                          borderColor: "var(--gk-border)",
                        }}
                      >
                        <div className="aspect-[4/3] max-h-52 w-full overflow-hidden">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={post.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                            />
                          ) : (
                            <div
                              aria-hidden="true"
                              className="h-full w-full"
                              style={{
                                background:
                                  "linear-gradient(135deg, var(--gk-red-soft), var(--gk-surface))",
                              }}
                            />
                          )}
                        </div>

                        <div className="flex flex-1 flex-col items-start gap-3 p-4 sm:p-5">
                          <div className="flex w-full items-center justify-between gap-2 text-xs">
                            <span
                              className="font-extrabold uppercase tracking-wider"
                              style={{ color: "var(--gk-red)" }}
                            >
                              {topic}
                            </span>
                            <span style={{ color: "var(--gk-text-muted)" }}>
                              {estimateReadingMinutes(post)} {copy.minRead}
                            </span>
                          </div>

                          <div className="min-w-0 space-y-1.5">
                            <h3
                              className="text-base font-extrabold leading-snug break-words"
                              style={{ fontFamily: "var(--gk-font-body)" }}
                            >
                              {post.title}
                            </h3>
                            <p
                              className="line-clamp-3 text-xs leading-relaxed break-words sm:text-sm"
                              style={{ color: "var(--gk-text-muted)" }}
                            >
                              {post.summary}
                            </p>
                          </div>

                          <div
                            className="mt-auto flex w-full items-center justify-between gap-2 border-t pt-3.5"
                            style={{ borderColor: "var(--gk-border)" }}
                          >
                            {publishedDate ? (
                              <time
                                dateTime={post.created_at}
                                className="text-xs"
                                style={{ color: "var(--gk-text-muted)" }}
                              >
                                {publishedDate}
                              </time>
                            ) : (
                              <span />
                            )}
                            <button
                              type="button"
                              onClick={() => setSelectedPostId(post.id)}
                              className="gk-btn gk-btn-surface text-xs py-1.5 px-3.5 cursor-pointer"
                            >
                              {copy.read}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}