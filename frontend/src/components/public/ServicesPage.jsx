import { useEffect, useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { cateringApi } from "../../api/client";

const SERVICE_SLUGS = [
  "weddings-receptions",
  "corporate-conferences",
  "graduations-family-gatherings",
  "private-parties-milestones",
  "tea-breaks-refreshments",
  "buffet-live-stations",
  "custom-dietary-menus",
  "onsite-crew-cleanup",
];

function matchesService(record, slug) {
  const haystack = `${record?.category || ""} ${record?.service_slug || ""} ${
    record?.slug || ""
  } ${record?.service_type || ""} ${record?.title || ""} ${
    record?.name || ""
  }`.toLowerCase();
  const normalized = String(slug || "").toLowerCase();
  const tokens = normalized.split("-").filter((t) => t.length > 2);
  return (
    haystack.includes(normalized) ||
    tokens.some((token) => haystack.includes(token))
  );
}

export default function ServicesPage({
  onBookInquiry,
  onNavigate,
  onOpenMenuSection,
}) {
  const { tp } = usePublicLanguage();
  const [menuItems, setMenuItems] = useState([]);
  const [publishedEvents, setPublishedEvents] = useState([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [menusRes, eventsRes] = await Promise.allSettled([
          cateringApi.listMenuItems(),
          cateringApi.listEvents ? cateringApi.listEvents() : Promise.resolve([]),
        ]);
        if (!active) return;

        if (menusRes.status === "fulfilled") {
          const rows = Array.isArray(menusRes.value)
            ? menusRes.value
            : menusRes.value?.results || [];
          setMenuItems(rows);
        }
        if (eventsRes.status === "fulfilled") {
          const rows = Array.isArray(eventsRes.value)
            ? eventsRes.value
            : eventsRes.value?.results || [];
          setPublishedEvents(rows);
        }
      } catch {
        // Keep empty catalog until admin publishes records
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const rawServices = Array.isArray(tp("servicesList")) ? tp("servicesList") : [];
  const services = SERVICE_SLUGS.map((slug, index) => {
    const item = rawServices[index] || {};
    return {
      slug,
      name: item.name || slug.replace(/-/g, " "),
      fit: item.fit || tp("serviceDefaultFit") || "",
      offer: item.offer || tp("serviceDefaultOffer") || "",
    };
  });

  return (
    <section className="py-8 md:py-12 space-y-10">
      <div
        className="rounded-2xl p-6 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6"
        style={{
          backgroundColor: "var(--gk-surface)",
          border: "1px solid var(--gk-border-subtle)",
        }}
      >
        <div className="space-y-2 max-w-2xl">
          <span
            className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full"
            style={{
              backgroundColor: "var(--gk-red-soft)",
              color: "var(--gk-red)",
            }}
          >
            {tp("navServices")}
          </span>
          <h1
            className="text-3xl md:text-4xl font-extrabold tracking-tight"
            style={{ color: "var(--gk-text-heading)" }}
          >
            {tp("servicesHeading")}
          </h1>
          <p
            className="text-sm md:text-base leading-relaxed"
            style={{ color: "var(--gk-text-body)" }}
          >
            {tp("servicesSubtitle")}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onBookInquiry &&
            onBookInquiry(tp("customMenuConsultationLabel"), {
              customMenu: true,
            })
          }
          className="px-5 py-3 rounded-xl text-sm font-bold cursor-pointer border-0 shrink-0"
          style={{ backgroundColor: "var(--gk-red)", color: "#ffffff" }}
        >
          {tp("customMenuConsultationCta")}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((service) => {
          const liveMenuCount = menuItems.filter((m) =>
            matchesService(m, service.slug)
          ).length;
          const liveOfferingCount = publishedEvents.filter((ev) =>
            matchesService(ev, service.slug)
          ).length;

          const countBadge =
            liveMenuCount > 0
              ? `${liveMenuCount} ${tp("menusCountLabel")}`
              : liveOfferingCount > 0
              ? `${liveOfferingCount} ${tp("offeringsCountLabel")}`
              : tp("adminCatalogReadyLabel");

          return (
            <article
              key={service.slug}
              className="rounded-2xl p-6 space-y-4 flex flex-col justify-between"
              style={{
                backgroundColor: "var(--gk-surface)",
                border: "1px solid var(--gk-border-subtle)",
              }}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h2
                    className="text-xl font-bold"
                    style={{ color: "var(--gk-text-heading)" }}
                  >
                    {service.name}
                  </h2>
                  <span
                    className="text-xs font-bold px-2.5 py-1 rounded-lg shrink-0"
                    style={{
                      backgroundColor: "var(--gk-red-soft)",
                      color: "var(--gk-red)",
                    }}
                  >
                    {countBadge}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  {service.fit && (
                    <p style={{ color: "var(--gk-text-body)" }}>
                      <strong style={{ color: "var(--gk-text-heading)" }}>
                        {tp("whoItIsForLabel")}:{" "}
                      </strong>
                      {service.fit}
                    </p>
                  )}
                  {service.offer && (
                    <p style={{ color: "var(--gk-text-body)" }}>
                      <strong style={{ color: "var(--gk-text-heading)" }}>
                        {tp("howWeOfferItLabel")}:{" "}
                      </strong>
                      {service.offer}
                    </p>
                  )}
                </div>
              </div>

              <div
                className="pt-3 flex flex-wrap items-center gap-3 border-t"
                style={{ borderColor: "var(--gk-border-subtle)" }}
              >
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate(service.slug)}
                  className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border-0"
                  style={{ backgroundColor: "var(--gk-red)", color: "#ffffff" }}
                >
                  {tp("openServicePageCta")}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onOpenMenuSection && onOpenMenuSection(service.slug)
                  }
                  className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: "transparent",
                    color: "var(--gk-text-heading)",
                    border: "1px solid var(--gk-border-subtle)",
                  }}
                >
                  {tp("viewServiceMenusCta")}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onBookInquiry &&
                    onBookInquiry(
                      `${service.name} — ${tp("customMenuConsultationLabel")}`,
                      { customMenu: true }
                    )
                  }
                  className="text-xs font-bold underline bg-transparent border-0 p-0 cursor-pointer"
                  style={{ color: "var(--gk-red)" }}
                >
                  {tp("customMenuConsultationCta")}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}