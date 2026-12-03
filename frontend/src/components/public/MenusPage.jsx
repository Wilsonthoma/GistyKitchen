import { useMemo, useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useTheme } from "../../context/ThemeContext";
import { STANDARD_SERVICE_SLUGS } from "../../config/publicServices";

const DARK_CARD_GRADIENT =
  "linear-gradient(145deg, rgba(24, 24, 27, 0.98) 0%, rgba(15, 15, 18, 0.98) 100%)";

function formatKesPrice(amount, currencyLabel = "KES") {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric) || numeric <= 0) return "";
  return `${currencyLabel} ${numeric.toLocaleString("en-KE")}`;
}

export default function MenusPage({ onBookInquiry, activeSection = "" }) {
  const { t, copy, getServiceCopy } = usePublicLanguage();
  const tp = t;
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [slugSelection, setSlugSelection] = useState({
    source: activeSection,
    slug: STANDARD_SERVICE_SLUGS.includes(activeSection) ? activeSection : "all",
  });
  const [searchQuery, setSearchQuery] = useState("");
  const effectiveSlug =
    slugSelection.source === activeSection
      ? slugSelection.slug
      : STANDARD_SERVICE_SLUGS.includes(activeSection)
      ? activeSection
      : "all";

  const cardSurface = isDark ? DARK_CARD_GRADIENT : "var(--gk-white)";
  const currencyLabel = tp("common.currency", "KES");

  const menuSections = useMemo(() => {
    const rawSections = Array.isArray(copy?.menuSections)
      ? copy.menuSections
      : Array.isArray(tp("menuSections"))
      ? tp("menuSections")
      : [];

    if (rawSections.length > 0) {
      return rawSections.map((sec, idx) => {
        const fallbackSlug =
          STANDARD_SERVICE_SLUGS[idx % STANDARD_SERVICE_SLUGS.length];
        const slug = STANDARD_SERVICE_SLUGS.includes(sec?.slug)
          ? sec.slug
          : fallbackSlug;
        const serviceInfo =
          typeof getServiceCopy === "function" ? getServiceCopy(slug) : {};
        return {
          id: sec?.id || slug || `section-${idx}`,
          slug,
          title: sec?.title || serviceInfo?.name || slug.replace(/-/g, " "),
          subtitle: sec?.subtitle || serviceInfo?.summary || "",
          pricePerGuestKes: sec?.pricePerGuestKes ?? sec?.price_kes ?? null,
          unitLabel: sec?.unitLabel || tp("menus.perGuestLabel", "per guest"),
          items: Array.isArray(sec?.items) ? sec.items : [],
        };
      });
    }

    const rawServices = Array.isArray(copy?.servicesList)
      ? copy.servicesList
      : [];
    return STANDARD_SERVICE_SLUGS.map((slug, idx) => {
      const svc = rawServices[idx] || {};
      const serviceInfo =
        typeof getServiceCopy === "function" ? getServiceCopy(slug) : {};
      const highlights = Array.isArray(svc.highlights)
        ? svc.highlights
        : Array.isArray(serviceInfo.highlights)
        ? serviceInfo.highlights
        : [];

      return {
        id: slug,
        slug,
        title: svc.name || serviceInfo.name || slug.replace(/-/g, " "),
        subtitle:
          svc.description ||
          serviceInfo.summary ||
          tp(
            "menus.defaultSectionSubtitle",
            "Curated dishes prepared fresh for events across our service regions."
          ),
        pricePerGuestKes: svc.startingPriceKes ?? svc.priceKes ?? null,
        unitLabel: tp("menus.perGuestLabel", "per guest"),
        items: highlights.map((dish, dIdx) => ({
          id: `${slug}-dish-${dIdx}`,
          name: typeof dish === "string" ? dish : dish?.name || "",
          description: typeof dish === "object" ? dish?.description || "" : "",
          dietary: typeof dish === "object" ? dish?.dietary || "" : "",
          priceKes: typeof dish === "object" ? dish?.priceKes || null : null,
        })),
      };
    });
  }, [copy, getServiceCopy, tp]);

  const filteredSections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return menuSections
      .filter((sec) => effectiveSlug === "all" || sec.slug === effectiveSlug)
      .map((sec) => {
        if (!query) return sec;
        const sectionMatches =
          String(sec.title).toLowerCase().includes(query) ||
          String(sec.subtitle).toLowerCase().includes(query);

        const matchingItems = sec.items.filter((item) => {
          const name = String(item?.name || "").toLowerCase();
          const desc = String(item?.description || "").toLowerCase();
          const diet = String(item?.dietary || "").toLowerCase();
          return (
            name.includes(query) || desc.includes(query) || diet.includes(query)
          );
        });

        if (sectionMatches) return sec;
        if (matchingItems.length > 0) {
          return { ...sec, items: matchingItems };
        }
        return null;
      })
      .filter(Boolean);
  }, [menuSections, searchQuery, effectiveSlug]);

  const handleRequestMenu = (sectionTitle) => {
    if (typeof onBookInquiry === "function") {
      onBookInquiry(sectionTitle, { customMenu: false });
    }
  };

  const handleCustomConsultation = (sectionTitle) => {
    if (typeof onBookInquiry === "function") {
      onBookInquiry(sectionTitle, { customMenu: true });
    }
  };

  const selectedSection = menuSections.find(
    (section) => section.slug === effectiveSlug
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <section
        className="space-y-5 rounded-2xl border p-5 md:p-7"
        style={{
          background: cardSurface,
          borderColor: "var(--gk-border)",
          color: "var(--gk-text-body)",
        }}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-3xl space-y-2">
            <h1 className="m-0 text-xl font-extrabold tracking-tight md:text-3xl">
              {tp("menus.pageTitle", "Menus")}
            </h1>
            <p className="m-0 text-sm leading-relaxed md:text-base">
              {tp(
                "menus.pageSubtitle",
                "Explore menu ideas by service and request one for your event."
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              handleCustomConsultation(
                selectedSection?.title ||
                  tp("menus.customMenuLabel", "Custom Menu")
              )
            }
            className="shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors"
            style={{
              backgroundColor: "var(--gk-red)",
              color: "#ffffff",
              border: "1px solid var(--gk-red)",
            }}
          >
            {tp("menus.requestCustomMenuCta", "Request a custom menu")}
          </button>
        </div>

        <div className="grid gap-3 border-t pt-4 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.55fr)]"
          style={{ borderColor: "var(--gk-border-subtle)" }}
        >
          <label className="grid gap-1.5 text-sm font-semibold">
            <span style={{ color: "var(--gk-text-heading)" }}>
              {tp("menus.searchLabel", "Search dishes")}
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={tp("menus.searchPlaceholder", "Dish or dietary need")}
              className="w-full rounded-xl border px-3.5 py-3 text-sm outline-none transition-colors"
              style={{
                backgroundColor: "var(--gk-input-bg)",
                borderColor: "var(--gk-input-border)",
                color: "var(--gk-text-body)",
              }}
            />
          </label>

          <label className="grid gap-1.5 text-sm font-semibold">
            <span style={{ color: "var(--gk-text-heading)" }}>
              {tp("menus.categoryFilterLabel", "Service")}
            </span>
            <select
              value={effectiveSlug}
              onChange={(event) =>
                setSlugSelection({
                  source: activeSection,
                  slug: event.target.value,
                })
              }
              className="w-full rounded-xl border px-3.5 py-3 text-sm outline-none transition-colors"
              style={{
                backgroundColor: "var(--gk-input-bg)",
                borderColor: "var(--gk-input-border)",
                color: "var(--gk-text-body)",
              }}
            >
              <option value="all">{tp("menus.allMenusTab", "All menus")}</option>
              {STANDARD_SERVICE_SLUGS.map((slug) => {
                const info =
                  typeof getServiceCopy === "function"
                    ? getServiceCopy(slug)
                    : {};
                return (
                  <option key={slug} value={slug}>
                    {info?.name ||
                      tp(`serviceSlugs.${slug}`, slug.replace(/-/g, " "))}
                  </option>
                );
              })}
            </select>
          </label>
        </div>
      </section>

      {filteredSections.length === 0 ? (
        <section
          className="flex flex-col gap-4 rounded-2xl border p-6 sm:flex-row sm:items-center sm:justify-between"
          style={{
            background: cardSurface,
            borderColor: "var(--gk-border)",
            color: "var(--gk-text-body)",
          }}
        >
          <div className="space-y-1">
            <h2
              className="m-0 text-base font-bold"
              style={{ color: "var(--gk-text-heading)" }}
            >
              {tp("menus.emptyTitle", "No matching menu items")}
            </h2>
            <p className="m-0 text-sm" style={{ color: "var(--gk-text-body)" }}>
              {tp("menus.emptyDescription", "Try another search or service.")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSlugSelection({ source: activeSection, slug: "all" });
            }}
            className="shrink-0 rounded-xl border px-4 py-2.5 text-sm font-semibold"
            style={{
              backgroundColor: "var(--gk-input-bg)",
              borderColor: "var(--gk-input-border)",
              color: "var(--gk-text-body)",
            }}
          >
            {tp("menus.resetFiltersCta", "Reset filters")}
          </button>
        </section>
      ) : (
        <div className="space-y-4">
          {filteredSections.map((section) => {
            const formattedRate = formatKesPrice(
              section.pricePerGuestKes,
              currencyLabel
            );

            return (
              <article
                key={section.id}
                id={`menu-section-${section.slug}`}
                className="space-y-4 rounded-2xl border p-5 md:p-6"
                style={{
                  background: cardSurface,
                  borderColor: "var(--gk-border)",
                  color: "var(--gk-text-body)",
                }}
              >
                <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-start sm:justify-between"
                  style={{ borderColor: "var(--gk-border-subtle)" }}
                >
                  <div className="min-w-0 space-y-1">
                    <h2
                      className="m-0 text-lg font-bold md:text-xl"
                      style={{ color: "var(--gk-text-heading)" }}
                    >
                      {section.title}
                    </h2>
                    {section.subtitle && (
                      <p className="m-0 max-w-2xl text-sm leading-relaxed">
                        {section.subtitle}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {formattedRate && (
                      <span
                        className="rounded-lg border px-3 py-2 text-xs font-semibold"
                        style={{
                          backgroundColor: "var(--gk-surface)",
                          borderColor: "var(--gk-border-subtle)",
                        }}
                      >
                        {formattedRate} · {section.unitLabel}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRequestMenu(section.title)}
                      className="rounded-xl px-4 py-2.5 text-sm font-bold"
                      style={{
                        backgroundColor: "var(--gk-red)",
                        color: "#ffffff",
                        border: "1px solid var(--gk-red)",
                      }}
                    >
                      {tp("menus.bookMenuCta", "Request this menu")}
                    </button>
                  </div>
                </div>

                {section.items.length > 0 ? (
                  <ul className="grid list-none grid-cols-1 gap-x-6 p-0 sm:grid-cols-2">
                    {section.items.map((item, idx) => {
                      const itemPrice = formatKesPrice(
                        item?.priceKes,
                        currencyLabel
                      );
                      return (
                        <li
                          key={item?.id || `${section.id}-item-${idx}`}
                          className="space-y-1 border-b py-3"
                          style={{ borderColor: "var(--gk-border-subtle)" }}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span
                              className="text-sm font-semibold"
                              style={{ color: "var(--gk-text-heading)" }}
                            >
                              {item?.name}
                            </span>
                            {itemPrice && (
                              <span
                                className="shrink-0 text-xs font-semibold"
                                style={{ color: "var(--gk-red)" }}
                              >
                                {itemPrice}
                              </span>
                            )}
                          </div>
                          {item?.description && (
                            <p className="m-0 text-xs leading-relaxed">
                              {item.description}
                            </p>
                          )}
                          {item?.dietary && (
                            <p className="m-0 text-xs font-medium">
                              {item.dietary}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="m-0 text-sm">
                    {tp(
                      "menus.customDishesNote",
                      "Menu items are tailored to your event and dietary needs."
                    )}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
