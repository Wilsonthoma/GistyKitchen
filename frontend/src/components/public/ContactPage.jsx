import { useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { cateringApi } from "../../api/client";

function createInitialForm(preselectedPackage, customMenuConsultation) {
  return {
    name: "",
    phone: "",
    email: "",
    event_date: "",
    guest_count: "",
    budget_kes: "",
    package_name: preselectedPackage,
    is_custom_menu: Boolean(customMenuConsultation),
    custom_menu_notes: "",
    message: "",
  };
}

export default function ContactPage({
  preselectedPackage = "",
  customMenuConsultation = false,
}) {
  const { tp } = usePublicLanguage();
  const [formData, setFormData] = useState(() =>
    createInitialForm(preselectedPackage, customMenuConsultation)
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const controlStyle = {
    backgroundColor: "var(--gk-input-bg)",
    border: "1px solid var(--gk-input-border)",
    color: "var(--gk-text-body)",
  };

  const handleChange = (field) => (event) => {
    const value =
      event.target.type === "checkbox"
        ? event.target.checked
        : event.target.value;
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    const message = [
      formData.budget_kes &&
        `${tp("budgetKesLabel")}: ${tp("common.currency", "KES")} ${formData.budget_kes}`,
      formData.custom_menu_notes &&
        `${tp("customMenuNotesLabel")}: ${formData.custom_menu_notes}`,
      formData.message,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await cateringApi.createInquiry({
        full_name: formData.name,
        phone: formData.phone,
        email: formData.email,
        event_date: formData.event_date || undefined,
        estimated_guests: formData.guest_count
          ? Number(formData.guest_count)
          : null,
        package_interest: formData.package_name,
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
    <section className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-12">
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10">
        <header className="space-y-5 lg:sticky lg:top-24">
          <div className="space-y-3">
            <span
              className="inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
              style={{
                backgroundColor: "var(--gk-red-soft)",
                color: "var(--gk-red)",
              }}
            >
              {tp("navContact", "Contact")}
            </span>
            <h1
              className="text-2xl font-extrabold md:text-3xl"
              style={{ color: "var(--gk-text-heading)" }}
            >
              {formData.is_custom_menu
                ? tp("customMenuConsultationHeading")
                : tp("contactHeading")}
            </h1>
            <p
              className="max-w-xl text-sm leading-relaxed md:text-base"
              style={{ color: "var(--gk-text-body)" }}
            >
              {formData.is_custom_menu
                ? tp("customMenuConsultationSubtitle")
                : tp("contactSubtitle")}
            </p>
          </div>

          <aside
            className="space-y-4 rounded-2xl border p-5 transition-colors duration-200 md:p-6"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-border-subtle)",
            }}
          >
            <div className="space-y-1">
              <h2
                className="text-base font-bold"
                style={{ color: "var(--gk-text-heading)" }}
              >
                {tp("contactSupportHeading")}
              </h2>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "var(--gk-text-body)" }}
              >
                {tp("contactSupportText")}
              </p>
            </div>

            <address className="not-italic">
              <ul className="space-y-3">
                <li className="flex flex-col gap-0.5">
                  <span
                    className="text-xs font-semibold uppercase tracking-wide"
                    style={{ color: "var(--gk-text-muted)" }}
                  >
                    {tp("contactEmailLabel")}
                  </span>
                  <a
                    href="mailto:bookings@gistykitchen.co.ke"
                    className="break-all text-sm font-semibold underline underline-offset-2"
                    style={{ color: "var(--gk-text-heading)" }}
                  >
                    bookings@gistykitchen.co.ke
                  </a>
                </li>
                <li className="flex flex-col gap-0.5">
                  <span
                    className="text-xs font-semibold uppercase tracking-wide"
                    style={{ color: "var(--gk-text-muted)" }}
                  >
                    {tp("contactPhoneLabel")}
                  </span>
                  <a
                    href="tel:+254700000000"
                    className="text-sm font-semibold underline underline-offset-2"
                    style={{ color: "var(--gk-text-heading)" }}
                  >
                    +254 700 000 000
                  </a>
                </li>
                <li className="flex flex-col gap-0.5">
                  <span
                    className="text-xs font-semibold uppercase tracking-wide"
                    style={{ color: "var(--gk-text-muted)" }}
                  >
                    {tp("contactRegionLabel")}
                  </span>
                  <span
                    className="text-sm font-semibold"
                    style={{ color: "var(--gk-text-heading)" }}
                  >
                    {tp("common.region")}
                  </span>
                </li>
              </ul>
            </address>
          </aside>
        </header>

        {submitted ? (
          <section
            role="status"
            className="space-y-4 rounded-2xl border p-6 transition-colors duration-200 md:p-8"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-border-subtle)",
            }}
          >
            <span
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-xl font-bold"
              style={{
                backgroundColor: "var(--gk-red-soft)",
                color: "var(--gk-red)",
              }}
              aria-hidden="true"
            >
              ✓
            </span>
            <h2
              className="text-xl font-bold"
              style={{ color: "var(--gk-text-heading)" }}
            >
              {tp("inquirySubmittedHeading")}
            </h2>
            <p
              className="text-sm leading-relaxed"
              style={{ color: "var(--gk-text-body)" }}
            >
              {tp("inquirySubmittedMessage")}
            </p>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border-0 px-4 py-2.5 text-sm font-bold transition-colors duration-200"
              style={{ backgroundColor: "var(--gk-red)", color: "#ffffff" }}
            >
              {tp("sendAnotherInquiryCta")}
            </button>
          </section>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border p-5 transition-colors duration-200 sm:p-7 md:p-8"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-border-subtle)",
            }}
          >
            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border p-3.5 text-sm font-medium"
                style={{
                  backgroundColor: "var(--gk-red-soft)",
                  borderColor: "var(--gk-red)",
                  color: "var(--gk-red)",
                }}
              >
                {errorMsg}
              </div>
            )}

            <fieldset className="space-y-4 border-0 p-0">
              <legend
                className="mb-1 text-base font-bold"
                style={{ color: "var(--gk-text-heading)" }}
              >
                {tp("contactDetailsSectionTitle")}
              </legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 text-sm font-semibold">
                  <span style={{ color: "var(--gk-text-heading)" }}>
                    {tp("fullNameLabel")} <span aria-hidden="true">*</span>
                  </span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    value={formData.name}
                    onChange={handleChange("name")}
                    className="w-full rounded-xl px-3.5 py-3 text-sm transition-colors duration-200"
                    style={controlStyle}
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-semibold">
                  <span style={{ color: "var(--gk-text-heading)" }}>
                    {tp("phoneNumberLabel")} <span aria-hidden="true">*</span>
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    required
                    value={formData.phone}
                    onChange={handleChange("phone")}
                    className="w-full rounded-xl px-3.5 py-3 text-sm transition-colors duration-200"
                    style={controlStyle}
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-semibold sm:col-span-2">
                  <span style={{ color: "var(--gk-text-heading)" }}>
                    {tp("emailAddressLabel")}
                  </span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange("email")}
                    className="w-full rounded-xl px-3.5 py-3 text-sm transition-colors duration-200"
                    style={controlStyle}
                  />
                </label>
              </div>
            </fieldset>

            <fieldset
              className="space-y-4 border-0 border-t p-0 pt-5"
              style={{ borderColor: "var(--gk-border-subtle)" }}
            >
              <legend
                className="mb-1 text-base font-bold"
                style={{ color: "var(--gk-text-heading)" }}
              >
                {tp("eventDetailsSectionTitle")}
              </legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 text-sm font-semibold">
                  <span style={{ color: "var(--gk-text-heading)" }}>
                    {tp("eventDateLabel")}
                  </span>
                  <input
                    type="date"
                    name="event_date"
                    value={formData.event_date}
                    onChange={handleChange("event_date")}
                    className="w-full rounded-xl px-3.5 py-3 text-sm transition-colors duration-200"
                    style={controlStyle}
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-semibold">
                  <span style={{ color: "var(--gk-text-heading)" }}>
                    {tp("guestCountLabel")}
                  </span>
                  <input
                    type="number"
                    name="guest_count"
                    min="1"
                    inputMode="numeric"
                    value={formData.guest_count}
                    onChange={handleChange("guest_count")}
                    className="w-full rounded-xl px-3.5 py-3 text-sm transition-colors duration-200"
                    style={controlStyle}
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-semibold">
                  <span style={{ color: "var(--gk-text-heading)" }}>
                    {tp("budgetKesLabel")}
                  </span>
                  <input
                    type="number"
                    name="budget_kes"
                    min="0"
                    step="500"
                    inputMode="decimal"
                    value={formData.budget_kes}
                    onChange={handleChange("budget_kes")}
                    className="w-full rounded-xl px-3.5 py-3 text-sm transition-colors duration-200"
                    style={controlStyle}
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-semibold">
                  <span style={{ color: "var(--gk-text-heading)" }}>
                    {tp("serviceOrMenuLabel")}
                  </span>
                  <input
                    type="text"
                    name="package_name"
                    value={formData.package_name}
                    onChange={handleChange("package_name")}
                    className="w-full rounded-xl px-3.5 py-3 text-sm transition-colors duration-200"
                    style={controlStyle}
                  />
                </label>
              </div>
            </fieldset>

            {!customMenuConsultation && (
              <label
                className="flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm font-semibold transition-colors duration-200"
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
                  className="mt-0.5 accent-[var(--gk-red)]"
                />
                <span>{tp("customMenuConsultationCheckbox")}</span>
              </label>
            )}

            {formData.is_custom_menu && (
              <label className="block space-y-1.5 text-sm font-semibold">
                <span style={{ color: "var(--gk-text-heading)" }}>
                  {tp("customMenuNotesLabel")}
                </span>
                <textarea
                  name="custom_menu_notes"
                  rows={3}
                  value={formData.custom_menu_notes}
                  onChange={handleChange("custom_menu_notes")}
                  className="w-full resize-y rounded-xl px-3.5 py-3 text-sm transition-colors duration-200"
                  style={controlStyle}
                />
              </label>
            )}

            <label className="block space-y-1.5 text-sm font-semibold">
              <span style={{ color: "var(--gk-text-heading)" }}>
                {tp("additionalNotesLabel")}
              </span>
              <textarea
                name="message"
                rows={4}
                value={formData.message}
                onChange={handleChange("message")}
                className="w-full resize-y rounded-xl px-3.5 py-3 text-sm transition-colors duration-200"
                style={controlStyle}
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl border-0 px-6 py-3 text-sm font-bold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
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
      </div>
    </section>
  );
}
