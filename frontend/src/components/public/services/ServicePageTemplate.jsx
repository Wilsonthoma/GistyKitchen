import { usePublicLanguage } from "../../../context/PublicLanguageContext";
import { useCatalog } from "../../../hooks/useCatalog";
import {
  resolveItemImage,
  resolveItemVideo,
} from "../../admin/catalog/catalogConfig";
import EventCard from "../../shared/EventCard";

function matchesServiceSlug(item, slug) {
  const normalized = String(slug || "").toLowerCase();
  return [item?.service_slug, item?.category, item?.slug].some(
    (value) => String(value || "").toLowerCase() === normalized
  );
}

export default function ServicePageTemplate({
  slug,
  onBookInquiry,
  onOpenMenuSection,
  onNavigate,
}) {
  const { tp, getServiceCopy } = usePublicLanguage();
  const { menus: catalogMenus, services: catalogServices, loading } =
    useCatalog();
  const serviceMeta = getServiceCopy(slug);
  const publishedService = catalogServices.find(
    (service) => service.slug === slug
  );

  const title =
    publishedService?.title ||
    serviceMeta.name ||
    slug.replace(/-/g, " ");
  const imageUrl =
    publishedService?.resolved_image_url ||
    resolveItemImage(publishedService);
  const videoUrl =
    publishedService?.resolved_video_url || resolveItemVideo(publishedService);
  const subtitle =
    publishedService?.summary ||
    serviceMeta.subtitle ||
    tp("servicesSubtitle") ||
    "";
  const whoItIsFor =
    publishedService?.who_for ||
    serviceMeta.fit ||
    tp("serviceDefaultFit") ||
    "";
  const howItIsOffered =
    publishedService?.overview ||
    serviceMeta.offer ||
    tp("serviceDefaultOffer") ||
    "";
  const menus = catalogMenus.filter((item) => matchesServiceSlug(item, slug));

  return (
    <section className="py-8 md:py-12 space-y-8">
      <div
        className="mx-auto w-full max-w-4xl rounded-2xl p-6 md:p-10 space-y-5"
        style={{
          backgroundColor: "var(--gk-surface)",
          border: "1px solid var(--gk-border-subtle)",
        }}
      >
        {onNavigate && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate("services")}
              className="text-xs font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              style={{ color: "var(--gk-text-body)" }}
            >
              {tp("backToServicesLabel")}
            </button>
          </div>
        )}

        <h1
          className="text-2xl font-extrabold md:text-3xl"
          style={{ color: "var(--gk-text-heading)" }}
        >
          {title}
        </h1>

        {(videoUrl || imageUrl) && (
          <div className="mx-auto aspect-video w-full max-w-2xl overflow-hidden rounded-xl bg-black/10">
            {videoUrl ? (
              <video
                src={videoUrl}
                poster={imageUrl || undefined}
                aria-label={title}
                autoPlay
                muted
                loop
                playsInline
                controls
                preload="metadata"
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={imageUrl}
                alt={title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            )}
          </div>
        )}

        {subtitle && (
          <p
            className="text-base leading-relaxed max-w-3xl"
            style={{ color: "var(--gk-text-body)" }}
          >
            {subtitle}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div
            className="rounded-xl p-4 space-y-1.5"
            style={{ border: "1px solid var(--gk-border-subtle)" }}
          >
            <h2
              className="text-sm font-bold uppercase tracking-wider"
              style={{ color: "var(--gk-red)" }}
            >
              {tp("whoItIsForLabel")}
            </h2>
            <p className="text-sm" style={{ color: "var(--gk-text-body)" }}>
              {whoItIsFor}
            </p>
          </div>

          <div
            className="rounded-xl p-4 space-y-1.5"
            style={{ border: "1px solid var(--gk-border-subtle)" }}
          >
            <h2
              className="text-sm font-bold uppercase tracking-wider"
              style={{ color: "var(--gk-red)" }}
            >
              {tp("howWeOfferItLabel")}
            </h2>
            <p className="text-sm" style={{ color: "var(--gk-text-body)" }}>
              {howItIsOffered}
            </p>
          </div>
          {publishedService?.where && (
            <div
              className="rounded-xl p-4 space-y-1.5"
              style={{ border: "1px solid var(--gk-border-subtle)" }}
            >
              <h2
                className="text-sm font-bold uppercase tracking-wider"
                style={{ color: "var(--gk-red)" }}
              >
                {tp("serviceAreaLabel", "Service Area")}
              </h2>
              <p className="text-sm" style={{ color: "var(--gk-text-body)" }}>
                {publishedService.where}
              </p>
            </div>
          )}
          {publishedService?.pricing_summary && (
            <div
              className="rounded-xl p-4 space-y-1.5"
              style={{ border: "1px solid var(--gk-border-subtle)" }}
            >
              <h2
                className="text-sm font-bold uppercase tracking-wider"
                style={{ color: "var(--gk-red)" }}
              >
                {tp("pricingLabel", "Pricing")}
              </h2>
              <p className="text-sm" style={{ color: "var(--gk-text-body)" }}>
                {publishedService.pricing_summary}
              </p>
            </div>
          )}
        </div>

        {publishedService?.included && (
          <p
            className="text-sm leading-relaxed max-w-3xl"
            style={{ color: "var(--gk-text-body)" }}
          >
            {publishedService.included}
          </p>
        )}

        {publishedService?.next_step && (
          <p className="text-sm font-semibold" style={{ color: "var(--gk-red)" }}>
            {publishedService.next_step}
          </p>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() =>
              onBookInquiry && onBookInquiry(title, { customMenu: false })
            }
            className="px-5 py-3 rounded-xl text-sm font-bold cursor-pointer border-0"
            style={{ backgroundColor: "var(--gk-red)", color: "#ffffff" }}
          >
            {publishedService?.cta_primary || tp("bookServiceCta")}
          </button>

          <button
            type="button"
            onClick={() => onOpenMenuSection && onOpenMenuSection(slug)}
            className="px-5 py-3 rounded-xl text-sm font-bold cursor-pointer"
            style={{
              backgroundColor: "transparent",
              color: "var(--gk-text-heading)",
              border: "1px solid var(--gk-border-subtle)",
            }}
          >
            {tp("viewServiceMenusCta")}
          </button>

          <a
            href="tel:+254700000000"
            aria-label={`${tp("callUsLabel")} +254 700 000 000`}
            className="px-5 py-3 rounded-xl text-sm font-bold cursor-pointer"
            style={{
              backgroundColor: "transparent",
              color: "var(--gk-red)",
              border: "1px solid var(--gk-red)",
              textDecoration: "none",
            }}
          >
            {tp("callUsLabel")}
          </a>
        </div>
      </div>

      <div className="space-y-4">
        <h2
          className="text-xl md:text-2xl font-bold"
          style={{ color: "var(--gk-text-heading)" }}
        >
          {tp("adminPublishedMenusHeading")}
        </h2>

        {loading ? (
          <p className="text-sm" style={{ color: "var(--gk-text-body)" }}>
            {tp("loadingLabel")}
          </p>
        ) : menus.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {menus.map((item, idx) => (
              <EventCard
                key={item.id || `${slug}-${idx}`}
                id={item.id || `${slug}-${idx}`}
                title={item.name}
                caption={item.description}
                county={[item.serving_info, item.dietary_notes]
                  .filter(Boolean)
                  .join(" • ")}
                imageUrl={resolveItemImage(item)}
                price={item.price_kes ?? null}
                detailsLabel={tp("viewServiceMenusCta")}
                bookLabel={tp("bookServiceCta")}
                onSelect={() => onOpenMenuSection?.(slug)}
                onBook={() => onBookInquiry?.(item.name)}
              />
            ))}
          </div>
        ) : (
          <div
            className="rounded-xl p-5 space-y-2"
            style={{
              backgroundColor: "var(--gk-surface)",
              border: "1px solid var(--gk-border-subtle)",
            }}
          >
            <p className="text-sm" style={{ color: "var(--gk-text-body)" }}>
              {tp("emptyServiceMenusMessage")}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
