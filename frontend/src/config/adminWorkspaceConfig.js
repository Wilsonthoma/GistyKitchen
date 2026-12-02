export const INQUIRY_STATUS_FILTERS = [
  "all",
  "new",
  "contacted",
  "converted",
  "closed",
];

export const EVENT_CATEGORY_OPTIONS = [
  { value: "wedding", label: "Wedding" },
  { value: "corporate", label: "Corporate" },
  { value: "graduation", label: "Graduation" },
  { value: "birthday", label: "Birthday" },
  { value: "funeral", label: "Funeral" },
  { value: "other", label: "Other" },
];

export const WORKSPACE_DEFAULTS = {
  defaultEventType: "wedding",
  defaultStatusFilter: "all",
};

export const DEFAULT_WORKSPACE_SETTINGS = {
  businessName: "Gisty Kitchen",
  contactPhone: "",
  contactEmail: "",
  currency: "KES",
  timezone: "Africa/Nairobi",
  defaultDepositPercent: 50,
  requireAgreementBeforeBooking: true,
  requireInitialPaymentForFulfillment: true,
  autoSendStkReminders: false,
  notifyOnNewInquiry: true,
};

export const WORKSPACE_SETTING_DEFINITIONS = [
  {
    key: "businessName",
    label: "Business Name",
    type: "text",
    section: "general",
    description: "Displayed on client quotes, receipts, and admin workspace.",
  },
  {
    key: "contactPhone",
    label: "Primary Business Phone",
    type: "text",
    section: "general",
    description: "Official phone number for client coordination and M-Pesa inquiries.",
  },
  {
    key: "contactEmail",
    label: "Official Email",
    type: "email",
    section: "general",
    description: "Email address for booking confirmations and notifications.",
  },
  {
    key: "defaultDepositPercent",
    label: "Default Deposit (%)",
    type: "select",
    section: "billing",
    options: [30, 40, 50, 60, 75, 100],
    description: "Minimum upfront deposit percentage required on new event bookings.",
  },
  {
    key: "requireAgreementBeforeBooking",
    label: "Require Confirmed Agreement Before Booking",
    type: "boolean",
    section: "workflow",
    description: "Block event creation until client agreement confirmation is checked.",
  },
  {
    key: "requireInitialPaymentForFulfillment",
    label: "Gate Fulfillment Behind Initial Payment",
    type: "boolean",
    section: "workflow",
    description: "Lock food, assets, staff, and budget allocation until deposit is paid.",
  },
  {
    key: "autoSendStkReminders",
    label: "Enable STK Push Payment Reminders",
    type: "boolean",
    section: "notifications",
    description: "Allow automated M-Pesa STK prompt reminders for upcoming installments.",
  },
  {
    key: "notifyOnNewInquiry",
    label: "New Inquiry Alerts",
    type: "boolean",
    section: "notifications",
    description: "Highlight incoming client inquiries in the admin workspace.",
  },
];
