import corporateImage from "../../assets/conferences and coporate.jpg";
import eventsImage from "../../assets/gullaryGardenReception2.jpg";
import foodImage from "../../assets/buffet.jpg";
import supportImage from "../../assets/site.jpg";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { GENERAL_SERVICE_GROUPS } from "../../config/publicServices";
import { useCatalog } from "../../hooks/useCatalog";
import {
  resolveItemImage,
  resolveItemVideo,
} from "../admin/catalog/catalogConfig";
import EventCard from "../shared/EventCard";

const GROUP_IMAGES = {
  events: eventsImage,
  business: corporateImage,
  food: foodImage,
  support: supportImage,
};

function getServiceSlug(record) {
  return String(record?.service_slug || record?.category || record?.slug || "")
    .trim()
    .toLowerCase();
}

const GROUP_COPY = {
  en: {
    events: {
      title: "Event Catering",
      summary:
        "Catering for weddings, graduations, family gatherings, and private celebrations.",
    },
    business: {
      title: "Corporate Hospitality",
      summary:
        "Conference catering, team meals, and refreshments for working sessions.",
    },
    food: {
      title: "Menus & Live Stations",
      summary:
        "Buffets, interactive food stations, and menus tailored to dietary needs.",
    },
    support: {
      title: "Onsite Event Support",
      summary:
        "Professional event crew, service support, and cleanup after your event.",
    },
  },
  sw: {
    events: {
      title: "Upishi wa Hafla",
      summary:
        "Upishi wa harusi, mahafali, mikusanyiko ya familia, na sherehe binafsi.",
    },
    business: {
      title: "Huduma za Kampuni",
      summary:
        "Upishi wa mikutano, milo ya timu, na viburudisho kwa mikutano ya kazi.",
    },
    food: {
      title: "Menyu na Vituo vya Upishi",
      summary:
        "Buffet, vituo vya upishi, na menyu zinazozingatia mahitaji ya lishe.",
    },
    support: {
      title: "Usaidizi wa Hafla",
      summary:
        "Wahudumu wa kitaalamu, usaidizi wa huduma, na usafi baada ya hafla.",
    },
  },
};

export default function ServiceDirectoryPage({
  onBookInquiry,
  onNavigate,
  onOpenServicePage,
}) {
  const { tp, getServiceCopy, publicLang } = usePublicLanguage();
  const {
    services: catalogServices,
    menus: menuItems,
    loading,
    error,
  } = useCatalog();

  const publishedBySlug = new Map(
    catalogServices.map((service) => [service.slug, service])
  );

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

  const copy = GROUP_COPY[publicLang] || GROUP_COPY.en;

  return (
    <section className="mx-auto w-full max-w-6xl space-y-4 sm:space-y-6 md:space-y-8 px-4 py-6 sm:px-6 sm:py-10 md:py-14 min-w-0">
      <header
        className="mx-auto w-full max-w-4xl flex flex-col gap-3 sm:gap-5 rounded-2xl border p-3.5 sm:p-6 md:flex-row md:items-center md:justify-between md:p-8 min-w-0"
        style={{
          backgroundColor: "var(--gk-white)",
          borderColor: "var(--gk-border-subtle)",
        }}
      >
        <div className="max-w-3xl space-y-1.5 sm:space-y-2 min-w-0">
          <h1
            className="font-bold tracking-tight break-words"
            style={{
              color: "var(--gk-text-heading)",
              fontFamily: "var(--gk-font-body)",
              fontSize: "clamp(1.15rem, 0.95rem + 1.1vw, 1.75rem)",
            }}
          >
            {tp("servicesHeading", "Catering Services")}
          </h1>
          <p
            className="text-[11px] leading-relaxed sm:text-sm md:text-base break-words"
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
          className="w-full sm:w-auto shrink-0 cursor-pointer rounded-xl border-0 px-3 sm:px-5 py-2 sm:py-3 text-[11px] sm:text-sm font-bold no-underline transition-opacity hover:opacity-90 break-words leading-tight text-center"
          style={{ backgroundColor: "var(--gk-red)", color: "#ffffff" }}
        >
          {tp("customMenuConsultationCta", "Request a Custom Menu")}
        </button>
      </header>

      {catalogStatus && (
        <p
          role={catalogStatus.role}
          className="rounded-xl border px-3 sm:px-4 py-2 sm:py-3 text-[11px] sm:text-sm break-words"
          style={{
            backgroundColor: "var(--gk-white)",
            borderColor: "var(--gk-border-subtle)",
            color: "var(--gk-text-muted)",
          }}
        >
          {catalogStatus.message}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5 min-w-0">
        {GENERAL_SERVICE_GROUPS.map((group) => {
          const text = copy[group.key];
          const serviceMedia = group.serviceSlugs
            .map((slug) => publishedBySlug.get(slug))
            .find(
              (service) =>
                service &&
                (resolveItemImage(service) || resolveItemVideo(service))
            );
          return (
            <div
              key={group.key}
              className="flex flex-col gap-2 sm:gap-3 min-w-0 h-full"
            >
              <div className="min-w-0 h-full [&>*]:h-full">
                <EventCard
                  title={text.title}
                  caption={text.summary}
                  imageUrl={
                    resolveItemImage(serviceMedia) || GROUP_IMAGES[group.key]
                  }
                  videoUrl={resolveItemVideo(serviceMedia)}
                  variant="partner"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 sm:gap-2 min-w-0">
                {group.serviceSlugs.map((slug) => {
                  const service = publishedBySlug.get(slug);
                  const localized = getServiceCopy(slug);
                  const menuCount = menuCounts.get(slug) || 0;
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() =>
                        onOpenServicePage
                          ? onOpenServicePage(slug)
                          : onNavigate?.(slug)
                      }
                      className="gk-btn gk-btn-surface text-[10px] sm:text-xs max-w-full whitespace-normal break-words leading-tight text-center"
                    >
                      <span className="min-w-0 break-words">
                        {service?.title || localized.name}
                        {menuCount > 0 && (
                          <span className="ml-1 opacity-70">
                            ({menuCount}{" "}
                            {tp(
                              menuCount === 1
                                ? "menuAvailableLabel"
                                : "menusCountLabel"
                            )}
                            )
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}