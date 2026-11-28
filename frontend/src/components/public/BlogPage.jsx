import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function BlogPage() {
  const { tp } = usePublicLanguage();
  const posts = Array.isArray(tp("blogPosts")) ? tp("blogPosts") : [];
  const heading = tp("blogTitle");

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
          {heading && heading !== "blogTitle" ? heading : "Catering Stories & Guides"}
        </h1>

        <section className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
          {posts.map((post, idx) => (
            <article
              key={idx}
              className="gk-card flex h-full min-w-0 max-w-full flex-col space-y-2 p-6"
            >
              <h2 className="text-xl font-bold leading-snug break-words">
                {post.title}
              </h2>
              <p className="text-sm leading-relaxed break-words">
                {post.summary}
              </p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}