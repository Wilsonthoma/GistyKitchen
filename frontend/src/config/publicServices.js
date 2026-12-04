export const STANDARD_SERVICE_SLUGS = [
  "weddings-receptions",
  "corporate-conferences",
  "graduations-family-gatherings",
  "private-parties-milestones",
  "tea-breaks-refreshments",
  "buffet-live-stations",
  "custom-dietary-menus",
  "onsite-crew-cleanup",
];

export const GENERAL_SERVICE_GROUPS = [
  {
    key: "events",
    serviceSlugs: [
      "weddings-receptions",
      "graduations-family-gatherings",
      "private-parties-milestones",
    ],
  },
  {
    key: "business",
    serviceSlugs: ["corporate-conferences", "tea-breaks-refreshments"],
  },
  {
    key: "food",
    serviceSlugs: ["buffet-live-stations", "custom-dietary-menus"],
  },
  {
    key: "support",
    serviceSlugs: ["onsite-crew-cleanup"],
  },
];
