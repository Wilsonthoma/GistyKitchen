import { useEffect, useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { cateringApi } from "../../api/client";
import { STANDARD_SERVICE_SLUGS } from "../../config/publicServices";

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
  const { tp, getServiceCopy } = usePublicLanguage();
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoadError, setMenuLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    cateringApi
      .listMenuItems()
      .then((response) => {
        if (!active) return;
        const rows = Array.isArray(response)
          ? response
          : Array.isArray(response?.results)
          ? response.results
          : [];
        setMenuItems(rows);
      })
      .catch(() => {
        if (active) setMenuLoadError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const services = STANDARD_SERVICE_SLUGS.map((slug) => ({
    slug,
    ...getServiceCopy(slug),
  }));

  return (
    <section className="space-y-8 py-8 md:py-12">
      <header className="flex flex-col gap-5 rounded-2xl border p-6 md:flex-row md:items-center md:justify-between md:p-8"
        style={{
          backgroundColor: "var(--gk-surface)",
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
          <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl"
            style={{ color: "var(--gk-text-heading)" }}
          >
            {tp("servicesHeading", "Catering Services")}
          </h1>
          <p
            className="text-sm leading-relaxed md:text-base"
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
          className="shrink-0 cursor-pointer rounded-xl border-0 px-5 py-3 text-sm font-bold"
          style={{ backgroundColor: "var(--gk-red)", color: "#ffffff" }}
        >
          {tp("customMenuConsultationCta", "Request a Custom Menu")}
        </button>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {services.map((service) => {
          const menuCount = menuItems.filter(
            (item) => getServiceSlug(item) === service.slug
          ).length;
          const catalogStatus = menuLoadError
            ? tp("catalogUnavailableLabel")
            : tp("catalogComingSoonLabel");

          return (
            <article
              key={service.slug}
              className="flex flex-col justify-between space-y-4 rounded-2xl border p-6"
              style={{
                backgroundColor: "var(--gk-surface)",
                borderColor: "var(--gk-border-subtle)",
              }}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <h2
                    className="text-xl font-bold"
                    style={{ color: "var(--gk-text-heading)" }}
                  >
                    {service.name}
                  </h2>
                  <span
                    className="shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: "var(--gk-red-soft)",
                      color: "var(--gk-red)",
                    }}
                  >
                    {menuCount > 0
                      ? `${menuCount} ${tp("menusCountLabel")}`
                      : catalogStatus}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  {service.fit && (
                    <p style={{ color: "var(--gk-text-body)" }}>
                      <strong style={{ color: "var(--gk-text-heading)" }}>
                        {tp("whoItIsForLabel")}:
                      </strong>{" "}
                      {service.fit}
                    </p>
                  )}
                  {service.offer && (
                    <p style={{ color: "var(--gk-text-body)" }}>
                      <strong style={{ color: "var(--gk-text-heading)" }}>
                        {tp("howWeOfferItLabel")}:
                      </strong>{" "}
                      {service.offer}
                    </p>
                  )}
                </div>
              </div>

              <div
                className="flex flex-wrap items-center gap-3 border-t pt-3"
                style={{ borderColor: "var(--gk-border-subtle)" }}
              >
                <button
                  type="button"
                  onClick={() => onNavigate?.(service.slug)}
                  className="cursor-pointer rounded-xl border-0 px-4 py-2 text-xs font-bold"
                  style={{ backgroundColor: "var(--gk-red)", color: "#ffffff" }}
                >
                  {tp("openServicePageCta")}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMenuSection?.(service.slug)}
                  className="cursor-pointer rounded-xl px-4 py-2 text-xs font-bold"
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
                    onBookInquiry?.(
                      `${service.name} — ${tp("customMenuConsultationLabel")}`,
                      { customMenu: true }
                    )
                  }
                  className="cursor-pointer border-0 bg-transparent p-0 text-xs font-bold underline"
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
