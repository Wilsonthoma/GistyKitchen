import { useEffect, useMemo, useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { cateringApi } from "../../api/client";
import LoadingSpinner from "../shared/LoadingSpinner";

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

function resolveSectionSlug(item) {
  const combined = `${item?.category || ""} ${item?.service_slug || ""} ${
    item?.slug || ""
  } ${item?.name || ""}`.toLowerCase();

  for (const slug of SERVICE_SLUGS) {
    if (combined.includes(slug)) {
      return slug;
    }
    const keywords = slug.split("-").filter((k) => k.length > 2);
    if (keywords.some((kw) => combined.includes(kw))) {
      return slug;
    }
  }

  return SERVICE_SLUGS[0];
}

export default function MenusPage({ onBookInquiry, activeSection = "" }) {
  const { tp } = usePublicLanguage();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState(activeSection || "all");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await cateringApi.listMenuItems();
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.results || [];
        setMenuItems(list);
      } catch {
        if (active) setMenuItems([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (activeSection) {
      setSelectedSlug(activeSection);
      const targetEl = document.getElementById(`menu-section-${activeSection}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [activeSection, loading]);

  const rawServices = Array.isArray(tp("servicesList")) ? tp("servicesList") : [];

  const groupedSections = useMemo(() => {
    const sections = SERVICE_SLUGS.map((slug, idx) => ({
      slug,
      title: rawServices[idx]?.name || slug.replace(/-/g, " "),
      items: [],
    }));

    const map = new Map(sections.map((sec) => [sec.slug, sec]));

    for (const item of menuItems) {
      const slug = resolveSectionSlug(item);
      const bucket = map.get(slug);
      if (bucket) {
        bucket.items.push(item);
      }
    }

    return sections;
  }, [menuItems, rawServices]);

  const visibleSections =
    selectedSlug && selectedSlug !== "all"
      ? groupedSections.filter((s) => s.slug === selectedSlug)
      : groupedSections;

  if (loading) {
    return <LoadingSpinner label={tp("loadingLabel")} />;
  }

  return (
    <section className="py-8 md:py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1
            className="text-3xl md:text-4xl font-extrabold"
            style={{ color: "var(--gk-text-heading)" }}
          >
            {tp("menusHeading")}
          </h1>
          <p
            className="text-sm md:text-base max-w-2xl"
            style={{ color: "var(--gk-text-body)" }}
          >
            {tp("menusSubtitle")}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onBookInquiry(tp("customMenuConsultationLabel"), {
              customMenu: true,
            })
          }
          className="px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer border-0 shrink-0"
          style={{
            backgroundColor: "var(--gk-red)",
            color: "#ffffff",
          }}
        >
          {tp("customMenuConsultationCta")}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedSlug("all")}
          className="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
          style={{
            backgroundColor:
              selectedSlug === "all" ? "var(--gk-red)" : "var(--gk-surface)",
            color: selectedSlug === "all" ? "#ffffff" : "var(--gk-text-body)",
            border: "1px solid var(--gk-border-subtle)",
          }}
        >
          {tp("allMenuSectionsLabel")}
        </button>

        {groupedSections.map((sec) => {
          const active = selectedSlug === sec.slug;
          return (
            <button
              key={sec.slug}
              type="button"
              onClick={() => setSelectedSlug(sec.slug)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: active ? "var(--gk-red)" : "var(--gk-surface)",
                color: active ? "#ffffff" : "var(--gk-text-body)",
                border: "1px solid var(--gk-border-subtle)",
              }}
            >
              {sec.title}
            </button>
          );
        })}
      </div>

      <div className="space-y-8">
        {visibleSections.map((section) => {
          const isHighlighted = activeSection === section.slug;

          return (
            <div
              key={section.slug}
              id={`menu-section-${section.slug}`}
              className="rounded-2xl p-6 space-y-5 scroll-mt-24"
              style={{
                backgroundColor: "var(--gk-surface)",
                border: isHighlighted
                  ? "2px solid var(--gk-red)"
                  : "1px solid var(--gk-border-subtle)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  className="text-xl md:text-2xl font-bold"
                  style={{ color: "var(--gk-text-heading)" }}
                >
                  {section.title}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    onBookInquiry(
                      `${section.title} — ${tp("customMenuConsultationLabel")}`,
                      { customMenu: true }
                    )
                  }
                  className="text-xs font-bold underline bg-transparent border-0 p-0 cursor-pointer"
                  style={{ color: "var(--gk-red)" }}
                >
                  {tp("requestSectionCustomMenuCta")}
                </button>
              </div>

              {section.items.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {section.items.map((item, idx) => (
                    <div
                      key={item.id || `${section.slug}-${idx}`}
                      className="rounded-xl p-4 space-y-2 flex flex-col justify-between"
                      style={{
                        border: "1px solid var(--gk-border-subtle)",
                      }}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3
                            className="text-base font-bold"
                            style={{ color: "var(--gk-text-heading)" }}
                          >
                            {item.name}
                          </h3>
                          {Number(item.price_kes) > 0 && (
                            <span
                              className="text-xs font-bold shrink-0"
                              style={{ color: "var(--gk-red)" }}
                            >
                              KES {Number(item.price_kes).toLocaleString()}
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <p
                            className="text-sm leading-relaxed"
                            style={{ color: "var(--gk-text-body)" }}
                          >
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            onBookInquiry(`${section.title} — ${item.name}`, {
                              customMenu: false,
                            })
                          }
                          className="text-xs font-bold bg-transparent border-0 p-0 cursor-pointer"
                          style={{ color: "var(--gk-red)" }}
                        >
                          {tp("selectMenuToBookCta")}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{ border: "1px solid var(--gk-border-subtle)" }}
                >
                  <p
                    className="text-sm"
                    style={{ color: "var(--gk-text-body)" }}
                  >
                    {tp("emptySectionMenusMessage")}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onBookInquiry(
                        `${section.title} — ${tp("customMenuConsultationLabel")}`,
                        { customMenu: true }
                      )
                    }
                    className="text-xs font-bold underline bg-transparent border-0 p-0 cursor-pointer shrink-0"
                    style={{ color: "var(--gk-red)" }}
                  >
                    {tp("customMenuConsultationCta")}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}