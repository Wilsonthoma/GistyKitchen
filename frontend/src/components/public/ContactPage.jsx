import { useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { cateringApi } from "../../api/client";
import { useCatalog } from "../../hooks/useCatalog";

const OTHER_INTEREST = "__other__";

function isValidKenyanPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return (
    /^254[17]\d{8}$/.test(digits) ||
    /^0[17]\d{8}$/.test(digits) ||
    /^[17]\d{8}$/.test(digits)
  );
}

function createInitialForm(preselectedPackage, customMenuConsultation) {
  return {
    name: "",
    phone: "",
    email: "",
    event_date: "",
    guest_count: "",
    budget_kes: "",
    package_name: preselectedPackage,
    other_interest: "",
    is_custom_menu: Boolean(customMenuConsultation),
    custom_menu_notes: "",
    message: "",
  };
}

export default function ContactPage({
  preselectedPackage = "",
  customMenuConsultation = false,
  sourcePage = "home",
}) {
  const { tp } = usePublicLanguage();
  const {
    services,
    packages,
    menus,
    loading: catalogLoading,
    error: catalogError,
  } = useCatalog();
  const [formData, setFormData] = useState(() =>
    createInitialForm(preselectedPackage, customMenuConsultation)
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const sourceCategory =
    sourcePage === "menus"
      ? "menu"
      : sourcePage === "pricing"
        ? "package"
        : sourcePage === "services" ||
            sourcePage.includes("-")
          ? "service"
          : "event";
  const contactHeading = tp(
    `contact${sourceCategory[0].toUpperCase()}${sourceCategory.slice(1)}Heading`,
    tp("contactHeading")
  );
  const contactSubtitle = tp(
    `contact${sourceCategory[0].toUpperCase()}${sourceCategory.slice(1)}Subtitle`,
    tp("contactSubtitle")
  );

  const controlStyle = {
    backgroundColor: "var(--gk-input-bg)",
    border: "1px solid var(--gk-input-border)",
    color: "var(--gk-text-body)",
  };
  const requiredMarker = (
    <>
      <span aria-hidden="true">*</span>
      <span className="sr-only">{tp("requiredFieldLabel")}</span>
    </>
  );
  const optionalMarker = (
    <span className="ml-1 text-[10px] sm:text-xs font-normal opacity-70">
      ({tp("optionalLabel")})
    </span>
  );
  const serviceOptions = services
    .map((service) => service.title)
    .filter(Boolean);
  const packageOptions = packages.map((item) => item.name).filter(Boolean);
  const menuOptions = menus.map((item) => item.name).filter(Boolean);
  const knownOptions = [...serviceOptions, ...packageOptions, ...menuOptions];
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;

  const handleChange = (field) => (event) => {
    const value =
      event.target.type === "checkbox"
        ? event.target.checked
        : event.target.value;
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMsg("");

    const name = formData.name.trim();
    if (name.length < 2) {
      setErrorMsg(tp("contactInvalidName"));
      return;
    }
    if (!isValidKenyanPhone(formData.phone)) {
      setErrorMsg(tp("contactInvalidPhone"));
      return;
    }
    if (
      formData.package_name === OTHER_INTEREST &&
      !formData.other_interest.trim()
    ) {
      setErrorMsg(tp("contactOtherInterestRequired"));
      return;
    }

    setSubmitting(true);
    const selectedInterest =
      formData.package_name === OTHER_INTEREST
        ? formData.other_interest.trim()
        : formData.package_name.trim();
    const message = [
      formData.budget_kes &&
        `${tp("budgetKesLabel")}: ${tp("common.currency", "KES")} ${formData.budget_kes}`,
      formData.is_custom_menu &&
        formData.custom_menu_notes &&
        `${tp("customMenuNotesLabel")}: ${formData.custom_menu_notes}`,
      formData.message,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await cateringApi.submitInquiry({
        full_name: name,
        phone: formData.phone.trim(),
        email: formData.email.trim() || undefined,
        event_date: formData.event_date || undefined,
        estimated_guests: formData.guest_count
          ? Number(formData.guest_count)
          : null,
        package_interest:
          selectedInterest || tp("contactInterestNotSpecified"),
        custom_menu_requested: formData.is_custom_menu,
        message,
      });
      setSubmitted(true);
    } catch (error) {
      setErrorMsg(error?.message || tp("inquirySubmitError"));
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setSubmitted(false);
    setErrorMsg("");
    setFormData(
      createInitialForm(preselectedPackage, customMenuConsultation)
    );
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-3 py-6 sm:px-4 sm:py-8 md:px-6 md:py-12">
      <header className="mb-5 sm:mb-7 max-w-3xl space-y-2 sm:space-y-3">
        <h1
          id="contact-page-heading"
          className="text-xl sm:text-2xl font-extrabold md:text-3xl break-words"
          style={{ color: "var(--gk-text-heading)" }}
        >
          {formData.is_custom_menu
            ? tp("customMenuConsultationHeading")
            : contactHeading}
        </h1>
        <p
          className="text-[11px] sm:text-sm leading-relaxed md:text-base break-words"
          style={{ color: "var(--gk-text-body)" }}
        >
          {formData.is_custom_menu
            ? tp("customMenuConsultationSubtitle")
            : contactSubtitle}
        </p>
      </header>

      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(16rem,0.8fr)]">
        {submitted ? (
          <section
            role="status"
            className="space-y-3 sm:space-y-4 rounded-2xl border p-4 sm:p-6 transition-colors duration-200 md:p-8"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-border-subtle)",
            }}
          >
            <span
              className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full text-lg sm:text-xl font-bold"
              style={{
                backgroundColor: "var(--gk-red-soft)",
                color: "var(--gk-red)",
              }}
              aria-hidden="true"
            >
              ✓
            </span>
            <h2
              className="text-base sm:text-xl font-bold break-words"
              style={{ color: "var(--gk-text-heading)" }}
            >
              {tp("inquirySubmittedHeading")}
            </h2>
            <p
              className="text-[11px] sm:text-sm leading-relaxed break-words"
              style={{ color: "var(--gk-text-body)" }}
            >
              {tp("inquirySubmittedMessage")}
            </p>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border-0 px-3 py-2 sm:px-4 sm:py-2.5 text-[11px] sm:text-sm font-bold transition-colors duration-200"
              style={{ backgroundColor: "var(--gk-red)", color: "#ffffff" }}
            >
              {tp("sendAnotherInquiryCta")}
            </button>
          </section>
        ) : (
          <form
            onSubmit={handleSubmit}
            aria-labelledby="contact-page-heading"
            className="space-y-4 sm:space-y-6 rounded-2xl border p-3.5 sm:p-5 transition-colors duration-200 sm:p-7 md:p-8"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-border-subtle)",
            }}
          >
            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border p-2.5 sm:p-3.5 text-[11px] sm:text-sm font-medium break-words"
                style={{
                  backgroundColor: "var(--gk-red-soft)",
                  borderColor: "var(--gk-red)",
                  color: "var(--gk-red)",
                }}
              >
                {errorMsg}
              </div>
            )}

            <fieldset className="space-y-3 sm:space-y-4 border-0 p-0">
              <legend
                className="mb-1 text-sm sm:text-base font-bold"
                style={{ color: "var(--gk-text-heading)" }}
              >
                {tp("contactDetailsSectionTitle")}
              </legend>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                <label className="block space-y-1 sm:space-y-1.5 text-[11px] sm:text-sm font-semibold min-w-0">
                  <span
                    className="break-words"
                    style={{ color: "var(--gk-text-heading)" }}
                  >
                    {tp("fullNameLabel")} {requiredMarker}
                  </span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    minLength={2}
                    maxLength={200}
                    required
                    value={formData.name}
                    onChange={handleChange("name")}
                    className="w-full min-w-0 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-3 text-[11px] sm:text-sm transition-colors duration-200"
                    style={controlStyle}
                  />
                </label>

                <label className="block space-y-1 sm:space-y-1.5 text-[11px] sm:text-sm font-semibold min-w-0">
                  <span
                    className="break-words"
                    style={{ color: "var(--gk-text-heading)" }}
                  >
                    {tp("phoneNumberLabel")} {requiredMarker}
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    inputMode="tel"
                    maxLength={20}
                    placeholder="0712 345 678"
                    required
                    value={formData.phone}
                    onChange={handleChange("phone")}
                    className="w-full min-w-0 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-3 text-[11px] sm:text-sm transition-colors duration-200 tabular-nums"
                    style={controlStyle}
                  />
                </label>

                <label className="block space-y-1 sm:space-y-1.5 text-[11px] sm:text-sm font-semibold sm:col-span-2 col-span-2 min-w-0">
                  <span
                    className="break-words"
                    style={{ color: "var(--gk-text-heading)" }}
                  >
                    {tp("emailAddressLabel")} {optionalMarker}
                  </span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    maxLength={254}
                    value={formData.email}
                    onChange={handleChange("email")}
                    className="w-full min-w-0 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-3 text-[11px] sm:text-sm transition-colors duration-200"
                    style={controlStyle}
                  />
                </label>
              </div>
            </fieldset>

            <fieldset className="space-y-3 sm:space-y-4 border-0 p-0 pt-3 sm:pt-5">
              <legend
                className="mb-1 text-sm sm:text-base font-bold"
                style={{ color: "var(--gk-text-heading)" }}
              >
                {tp("eventDetailsSectionTitle")}
              </legend>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                <label className="block space-y-1 sm:space-y-1.5 text-[11px] sm:text-sm font-semibold min-w-0">
                  <span
                    className="break-words"
                    style={{ color: "var(--gk-text-heading)" }}
                  >
                    {tp("eventDateLabel")} {optionalMarker}
                  </span>
                  <input
                    type="date"
                    name="event_date"
                    min={today}
                    value={formData.event_date}
                    onChange={handleChange("event_date")}
                    className="w-full min-w-0 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-3 text-[11px] sm:text-sm transition-colors duration-200"
                    style={controlStyle}
                  />
                </label>

                <label className="block space-y-1 sm:space-y-1.5 text-[11px] sm:text-sm font-semibold min-w-0">
                  <span
                    className="break-words"
                    style={{ color: "var(--gk-text-heading)" }}
                  >
                    {tp("guestCountLabel")} {optionalMarker}
                  </span>
                  <input
                    type="number"
                    name="guest_count"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={formData.guest_count}
                    onChange={handleChange("guest_count")}
                    className="w-full min-w-0 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-3 text-[11px] sm:text-sm transition-colors duration-200 tabular-nums"
                    style={controlStyle}
                  />
                </label>

                <label className="block space-y-1 sm:space-y-1.5 text-[11px] sm:text-sm font-semibold min-w-0">
                  <span
                    className="break-words"
                    style={{ color: "var(--gk-text-heading)" }}
                  >
                    {tp("budgetKesLabel")} {optionalMarker}
                  </span>
                  <input
                    type="number"
                    name="budget_kes"
                    min="0"
                    step="1"
                    inputMode="decimal"
                    value={formData.budget_kes}
                    onChange={handleChange("budget_kes")}
                    className="w-full min-w-0 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-3 text-[11px] sm:text-sm transition-colors duration-200 tabular-nums"
                    style={controlStyle}
                  />
                </label>

                <label className="block space-y-1 sm:space-y-1.5 text-[11px] sm:text-sm font-semibold min-w-0">
                  <span
                    className="break-words"
                    style={{ color: "var(--gk-text-heading)" }}
                  >
                    {tp("serviceOrMenuLabel")} {optionalMarker}
                  </span>
                  <select
                    name="package_name"
                    value={formData.package_name}
                    onChange={handleChange("package_name")}
                    className="w-full min-w-0 rounded-xl px-2 sm:px-3.5 py-2 sm:py-3 text-[11px] sm:text-sm transition-colors duration-200"
                    style={controlStyle}
                  >
                    <option value="">
                      {catalogLoading
                        ? tp("contactChoicesLoading")
                        : tp("contactSelectPlaceholder")}
                    </option>
                    {formData.package_name &&
                      formData.package_name !== OTHER_INTEREST &&
                      !knownOptions.includes(formData.package_name) && (
                        <option value={formData.package_name}>
                          {formData.package_name}
                        </option>
                      )}
                    {serviceOptions.length > 0 && (
                      <optgroup label={tp("contactServicesGroup")}>
                        {serviceOptions.map((option, index) => (
                          <option
                            key={`service-${index}-${option}`}
                            value={option}
                          >
                            {option}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {packageOptions.length > 0 && (
                      <optgroup label={tp("contactPackagesGroup")}>
                        {packageOptions.map((option, index) => (
                          <option
                            key={`package-${index}-${option}`}
                            value={option}
                          >
                            {option}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {menuOptions.length > 0 && (
                      <optgroup label={tp("contactMenusGroup")}>
                        {menuOptions.map((option, index) => (
                          <option
                            key={`menu-${index}-${option}`}
                            value={option}
                          >
                            {option}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    <option value={OTHER_INTEREST}>
                      {tp("contactOtherOption")}
                    </option>
                  </select>
                </label>
              </div>
            </fieldset>

            {catalogError && (
              <p
                role="status"
                className="text-[10px] sm:text-xs"
                style={{ color: "var(--gk-text-muted)" }}
              >
                {tp("contactOptionsUnavailable")}
              </p>
            )}

            {formData.package_name === OTHER_INTEREST && (
              <label className="block space-y-1 sm:space-y-1.5 text-[11px] sm:text-sm font-semibold min-w-0">
                <span
                  className="break-words"
                  style={{ color: "var(--gk-text-heading)" }}
                >
                  {tp("contactOtherInterestLabel")} {requiredMarker}
                </span>
                <input
                  type="text"
                  name="other_interest"
                  maxLength={150}
                  required
                  value={formData.other_interest}
                  onChange={handleChange("other_interest")}
                  className="w-full min-w-0 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-3 text-[11px] sm:text-sm transition-colors duration-200"
                  style={controlStyle}
                />
              </label>
            )}

            <label
              className="flex cursor-pointer items-start gap-2 sm:gap-3 rounded-xl border p-2.5 sm:p-3.5 text-[11px] sm:text-sm font-semibold transition-colors duration-200 break-words"
              style={{
                backgroundColor: "var(--gk-input-bg)",
                borderColor: "var(--gk-input-border)",
                color: "var(--gk-text-heading)",
              }}
            >
              <input
                type="checkbox"
                checked={formData.is_custom_menu}
                onChange={handleChange("is_custom_menu")}
                className="mt-0.5 shrink-0 accent-[var(--gk-red)]"
              />
              <span>{tp("customMenuConsultationCheckbox")}</span>
            </label>

            {formData.is_custom_menu && (
              <label className="block space-y-1 sm:space-y-1.5 text-[11px] sm:text-sm font-semibold min-w-0">
                <span
                  className="break-words"
                  style={{ color: "var(--gk-text-heading)" }}
                >
                  {tp("customMenuNotesLabel")} {optionalMarker}
                </span>
                <textarea
                  name="custom_menu_notes"
                  rows={3}
                  value={formData.custom_menu_notes}
                  onChange={handleChange("custom_menu_notes")}
                  className="w-full min-w-0 resize-y rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-3 text-[11px] sm:text-sm transition-colors duration-200"
                  style={controlStyle}
                />
              </label>
            )}

            <label className="block space-y-1 sm:space-y-1.5 text-[11px] sm:text-sm font-semibold min-w-0">
              <span
                className="break-words"
                style={{ color: "var(--gk-text-heading)" }}
              >
                {tp("additionalNotesLabel")} {optionalMarker}
              </span>
              <textarea
                name="message"
                rows={4}
                value={formData.message}
                onChange={handleChange("message")}
                className="w-full min-w-0 resize-y rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-3 text-[11px] sm:text-sm transition-colors duration-200"
                style={controlStyle}
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl border-0 px-4 py-2.5 sm:px-6 sm:py-3 text-[11px] sm:text-sm font-bold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              style={{ backgroundColor: "var(--gk-red)", color: "#ffffff" }}
            >
              {submitting
                ? tp("submittingLabel")
                : formData.is_custom_menu
                ? tp("submitCustomMenuConsultationCta")
                : tp("submitInquiryCta")}
            </button>
          </form>
        )}

        <aside
          aria-labelledby="contact-support-heading"
          className="space-y-3 sm:space-y-4 rounded-2xl border p-3.5 sm:p-5 transition-colors duration-200 md:p-6 min-w-0"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-border-subtle)",
          }}
        >
          <div className="space-y-1 min-w-0">
            <h2
              id="contact-support-heading"
              className="text-sm sm:text-base font-bold break-words"
              style={{ color: "var(--gk-text-heading)" }}
            >
              {tp("contactSupportHeading")}
            </h2>
            <p
              className="text-[11px] sm:text-sm leading-relaxed break-words"
              style={{ color: "var(--gk-text-body)" }}
            >
              {tp("contactSupportText")}
            </p>
          </div>

          <address className="not-italic">
            <ul className="space-y-2.5 sm:space-y-3">
              <li className="flex flex-col gap-0.5 min-w-0">
                <span
                  className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide"
                  style={{ color: "var(--gk-text-muted)" }}
                >
                  {tp("contactEmailLabel")}
                </span>
                <a
                  href="mailto:bookings@gistykitchen.co.ke"
                  className="break-all text-[11px] sm:text-sm font-semibold underline underline-offset-2"
                  style={{ color: "var(--gk-text-heading)" }}
                >
                  bookings@gistykitchen.co.ke
                </a>
              </li>
              <li className="flex flex-col gap-0.5 min-w-0">
                <span
                  className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide"
                  style={{ color: "var(--gk-text-muted)" }}
                >
                  {tp("contactPhoneLabel")}
                </span>
                <a
                  href="tel:+254700000000"
                  className="text-[11px] sm:text-sm font-semibold underline underline-offset-2 break-words"
                  style={{ color: "var(--gk-text-heading)" }}
                >
                  +254 700 000 000
                </a>
              </li>
            </ul>
          </address>
        </aside>
      </div>
    </section>
  );
}