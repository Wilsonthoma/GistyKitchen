import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function GalleryPage() {
  const { tp } = usePublicLanguage();
  const items = tp("galleryItems") || [];

  return (
    <div className="space-y-8 pb-8">
      <section className="space-y-2">
        <span className="gk-badge-red">{tp("galleryBadge")}</span>
        <h1 className="text-3xl md:text-4xl pt-1">{tp("galleryTitle")}</h1>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {items.map((item, idx) => (
          <figure key={idx} className="gk-card p-6 space-y-3 m-0">
            <div
              className="h-40 rounded-xl flex items-center justify-center text-sm font-bold border"
              style={{
                backgroundColor: "var(--gk-surface)",
                borderColor: "var(--gk-border)",
              }}
            >
              {tp("brandName")} &bull; {item.title}
            </div>
            <figcaption className="space-y-1">
              <h2 className="text-xl">{item.title}</h2>
              <p className="text-sm leading-relaxed">{item.caption}</p>
            </figcaption>
          </figure>
        ))}
      </section>
    </div>
  );
}