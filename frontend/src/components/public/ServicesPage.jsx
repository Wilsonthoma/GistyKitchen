import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { STANDARD_SERVICE_SLUGS } from "../../config/publicServices";
import { useCatalog } from "../../hooks/useCatalog";
import {
  resolveItemImage,
  SERVICE_TYPE_OPTIONS,
} from "../components/admin/catalog/catalogConfig";

const SERVICE_TYPE_LABELS = new Map(
  SERVICE_TYPE_OPTIONS.map((opt) => [opt.value, opt.label])
);

function getServiceSlug(record) {
  return String(record?.service_slug || record?.category || record?.slug || "")
    .trim()
    .toLowerCase();
}

export default function ServiceDirectoryPage({
  onBookInquiry,
  onNavigate,
  onOpenMenuSection,
}) {
  const { tp, getServiceCopy, publicLang } = usePublicLanguage();
  const {
    services: catalogServices,
    menus: menuItems,
    loading,
    error,
  } = useCatalog();

  const services = STANDARD_SERVICE_SLUGS.map((slug) => {
    const localized = getServiceCopy(slug);
    const published = catalogServices.find((service) => service.slug === slug);
    const usePublishedCopy = publicLang !== "sw";
    const serviceTypeLabel =
      SERVICE_TYPE_LABELS.get(published?.service_type) ||
      published?.service_type ||
      "";

    return {
      slug,
      ...localized,
      name:
        usePublishedCopy && published?.title ? published.title : localized.name,
      summary:
        usePublishedCopy && published?.summary
          ? published.summary
          : localized.summary,
      fit:
        usePublishedCopy && published?.who_for
          ? published.who_for
          : localized.fit,
      offer:
        usePublishedCopy && published?.pricing_summary
          ? published.pricing_summary
          : localized.offer,
      serviceTypeLabel: usePublishedCopy ? serviceTypeLabel : "",
      imageUrl: published ? resolveItemImage(published) : "",
    };
  });

  const menuCounts = new Map();

  menuItems.forEach((item) => {
    const slug = getServiceSlug(item);
    if (slug) menuCounts.set(slug, (menuCounts.get(slug) || 0) + 1);
  });

  let catalogStatus = null;
  if (loading) {
    catalogStatus = {
      role: "status",
      message: tp("catalogLoadingLabel", "Loading menu information…"),
    };
  } else if (error) {
    catalogStatus = {
      role: "alert",
      message: tp("catalogUnavailableLabel", "Menu information unavailable"),
    };
  } else if (menuCounts.size === 0) {
    catalogStatus = {
      role: "status",
      message: tp("catalogComingSoonLabel", "Menus coming soon"),
    };
  }

  return (
    <section className="space-y-6 py-6 sm:py-8 md:py-10">
      <header
        className="flex flex-col gap-5 rounded-2xl border p-5 sm:p-6 md:flex-row md:items-center md:justify-between md:p-8"
        style={{
          backgroundColor: "var(--gk-white)",
          borderColor: "var(--gk-border-subtle)",
        }}
      >
        <div className="max-w-3xl space-y-2">
          <span
            className="inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
            style={{
              backgroundColor: "var(--gk-red-soft)",
              color: "var(--gk-red)",
            }}
          >
            {tp("navServices", "Services")}
          </span>
          <h1
            className="text-xl font-bold tracking-tight"
            style={{
              color: "var(--gk-text-heading)",
              fontFamily: "var(--gk-font-body)",
              fontSize: "clamp(1.25rem, 1rem + 1.2vw, 1.75rem)",
            }}
          >
            {tp("servicesHeading", "Catering Services")}
          </h1>
          <p
            className="text-sm leading-relaxed sm:text-base"
            style={{ color: "var(--gk-text-body)" }}
          >
            {tp("servicesSubtitle", "Explore our catering services.")}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onBookInquiry?.(tp("customMenuConsultationLabel"), {
              customMenu: true,
            })
          }
          className="w-full shrink-0 cursor-pointer rounded-xl border-0 px-5 py-3 text-sm font-bold no-underline transition-opacity hover:opacity-90 sm:w-auto"
          style={{ backgroundColor: "var(--gk-red)", color: "#ffffff" }}
        >
          {tp("customMenuConsultationCta", "Request a Custom Menu")}
        </button>
      </header>

      {catalogStatus && (
        <p
          role={catalogStatus.role}
          className="rounded-xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: "var(--gk-white)",
            borderColor: "var(--gk-border-subtle)",
            color: "var(--gk-text-muted)",
          }}
        >
          {catalogStatus.message}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
        {services.map((service) => {
          const menuCount = menuCounts.get(service.slug) || 0;

          return (
            <article
              key={service.slug}
              className="flex h-full flex-col gap-5 rounded-2xl border p-4 sm:p-5"
              style={{
                backgroundColor: "var(--gk-white)",
                borderColor: "var(--gk-border-subtle)",
              }}
            >
              <div className="space-y-4">
                {service.imageUrl && (
                  <div
                    className="relative aspect-[4/3] w-full overflow-hidden rounded-xl"
                    style={{ backgroundColor: "var(--gk-surface)" }}
                  >
                    <img
                      src={service.imageUrl}
                      alt={service.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2
                      className="text-lg font-bold leading-snug sm:text-xl"
                      style={{
                        color: "var(--gk-text-heading)",
                        fontFamily: "var(--gk-font-body)",
                        fontWeight: 700,
                      }}
                    >
                      {service.name}
                    </h2>
                    {service.serviceTypeLabel && (
                      <p
                        className="text-xs font-semibold"
                        style={{ color: "var(--gk-text-muted)" }}
                      >
                        {service.serviceTypeLabel}
                      </p>
                    )}
                  </div>
                  {menuCount > 0 && (
                    <span
                      className="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: "var(--gk-red-soft)",
                        color: "var(--gk-red)",
                      }}
                    >
                      {menuCount}{" "}
                      {tp(
                        menuCount === 1 ? "menuAvailableLabel" : "menusCountLabel"
                      )}
                    </span>
                  )}
                </div>

                <dl className="space-y-3 text-sm leading-relaxed">
                  {service.summary && (
                    <div className="space-y-1">
                      <dt
                        className="text-xs font-bold uppercase tracking-wide"
                        style={{ color: "var(--gk-text-muted)" }}
                      >
                        {tp("summaryLabel", "Summary")}
                      </dt>
                      <dd style={{ color: "var(--gk-text-body)" }}>
                        {service.summary}
                      </dd>
                    </div>
                  )}
                  {service.fit && (
                    <div className="space-y-1">
                      <dt
                        className="text-xs font-bold uppercase tracking-wide"
                        style={{ color: "var(--gk-text-muted)" }}
                      >
                        {tp("whoItIsForLabel")}
                      </dt>
                      <dd style={{ color: "var(--gk-text-body)" }}>
                        {service.fit}
                      </dd>
                    </div>
                  )}
                  {service.offer && (
                    <div className="space-y-1">
                      <dt
                        className="text-xs font-bold uppercase tracking-wide"
                        style={{ color: "var(--gk-text-muted)" }}
                      >
                        {tp("howWeOfferItLabel")}
                      </dt>
                      <dd style={{ color: "var(--gk-text-body)" }}>
                        {service.offer}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-auto flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate?.(service.slug)}
                  className="min-w-[7rem] flex-1 cursor-pointer rounded-xl border-0 px-3 py-2.5 text-xs font-bold no-underline transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--gk-red)", color: "#ffffff" }}
                >
                  {tp("openServicePageCta")}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMenuSection?.(service.slug)}
                  className="min-w-[7rem] flex-1 cursor-pointer rounded-xl px-3 py-2.5 text-xs font-bold no-underline transition-colors"
                  style={{
                    backgroundColor: "transparent",
                    color: "var(--gk-text-heading)",
                    border: "1px solid var(--gk-border-subtle)",
                  }}
                >
                  {tp("viewServiceMenusCta")}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}