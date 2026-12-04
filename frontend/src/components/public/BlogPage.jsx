import { useCallback, useEffect, useState } from "react";
import { cateringApi } from "../../api/client";
import { usePublicLanguage } from "../../context/PublicLanguageContext";

const COPY = {
  en: {
    title: "Planning Tips & Catering Stories",
    loading: "Loading articles...",
    loadError: "Unable to load articles.",
    retry: "Try again",
    empty: "No articles have been published yet. Please check back soon.",
    read: "Read article",
    requestQuote: "Request a Quote",
    published: "Published",
  },
  sw: {
    title: "Vidokezo vya Upangaji na Hadithi za Upishi",
    loading: "Inapakia makala...",
    loadError: "Imeshindikana kupakia makala.",
    retry: "Jaribu tena",
    empty: "Bado hakuna makala zilizochapishwa. Tafadhali tembelea tena baadaye.",
    read: "Soma makala",
    requestQuote: "Omba Makadirio",
    published: "Imechapishwa",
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

export default function BlogPage({ onBookInquiry, onNavigate }) {
  const { publicLang, tp } = usePublicLanguage();
  const lang = publicLang === "sw" ? "sw" : "en";
  const copy = COPY[lang];
  const [posts, setPosts] = useState([]);
  const [selectedPostId, setSelectedPostId] = useState(null);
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

  const activePost =
    posts.find((post) => post.id === selectedPostId) || posts[0] || null;

  function handleInquiryFromPost(title) {
    if (typeof onBookInquiry === "function") {
      onBookInquiry(title);
    } else if (typeof onNavigate === "function") {
      onNavigate("contact");
    }
  }

  const hasInquiryHandler =
    typeof onBookInquiry === "function" || typeof onNavigate === "function";

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="min-w-0 max-w-full space-y-2">
          <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
            {tp("blogTitle") !== "blogTitle" ? tp("blogTitle") : copy.title}
          </h1>
        </header>

        {loading ? (
          <p role="status" className="gk-surface-card p-6 text-sm">
            {copy.loading}
          </p>
        ) : error ? (
          <div
            role="alert"
            className="gk-surface-card space-y-3 p-6 text-sm"
          >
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
          <p className="gk-surface-card p-6 text-sm">{copy.empty}</p>
        ) : (
          <>
            <section
              aria-label={tp("blogTitle") !== "blogTitle" ? tp("blogTitle") : copy.title}
              className="grid grid-cols-1 gap-5 md:grid-cols-2"
            >
              {posts.map((post) => {
                const isSelected = post.id === activePost?.id;
                const imageUrl = post.resolved_image_url || post.image;
                const publishedDate = formatPublishedDate(
                  post.created_at,
                  lang === "sw" ? "sw-KE" : "en-KE"
                );

                return (
                  <article
                    key={post.id}
                    className="gk-card flex min-w-0 flex-col overflow-hidden"
                  >
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt={post.title}
                        loading="lazy"
                        className="aspect-video w-full object-cover"
                      />
                    )}
                    <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
                      <div className="min-w-0 space-y-2">
                        <h2 className="text-lg font-bold leading-snug break-words">
                          {post.title}
                        </h2>
                        {publishedDate && (
                          <time
                            dateTime={post.created_at}
                            className="text-xs opacity-70"
                          >
                            {copy.published} {publishedDate}
                          </time>
                        )}
                        <p className="text-sm leading-relaxed break-words">
                          {post.summary}
                        </p>
                      </div>
                      <div className="mt-auto flex flex-wrap gap-3">
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedPostId(post.id)}
                          className={`gk-btn ${isSelected ? "gk-btn-red" : ""}`}
                        >
                          {copy.read}
                        </button>
                        {hasInquiryHandler && (
                          <button
                            type="button"
                            onClick={() => handleInquiryFromPost(post.title)}
                            className="gk-btn gk-btn-surface"
                          >
                            {tp("homeRequestQuote") || copy.requestQuote}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            {activePost && (
              <article className="gk-surface-card min-w-0 max-w-full space-y-4 p-6 sm:p-8">
                <header className="space-y-2">
                  <h2 className="text-xl font-bold break-words sm:text-2xl">
                    {activePost.title}
                  </h2>
                  <p className="text-sm leading-relaxed break-words">
                    {activePost.summary}
                  </p>
                </header>
                <div className="whitespace-pre-line text-sm leading-7 break-words">
                  {activePost.content}
                </div>
                {hasInquiryHandler && (
                  <button
                    type="button"
                    onClick={() => handleInquiryFromPost(activePost.title)}
                    className="gk-btn gk-btn-red"
                  >
                    {tp("homeBookCta") || copy.requestQuote}
                  </button>
                )}
              </article>
            )}
          </>
        )}
      </div>
    </main>
  );
}
