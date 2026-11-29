import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function BlogPage() {
  const { tp } = usePublicLanguage();
  const posts = tp("blogPosts") || [];

  return (
    <div className="space-y-8 pb-8">
      <section className="space-y-2">
        <span className="gk-badge-red">{tp("blogBadge")}</span>
        <h1 className="text-3xl md:text-4xl pt-1">{tp("blogTitle")}</h1>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((post, idx) => (
          <article key={idx} className="gk-card p-6 space-y-2">
            <span className="gk-badge-black">{tp("regionBadge")}</span>
            <h2 className="text-2xl pt-1">{post.title}</h2>
            <p className="text-sm leading-relaxed">{post.summary}</p>
          </article>
        ))}
      </section>
    </div>
  );
}