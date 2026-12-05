import { useEffect, useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { cateringApi } from "../../api/client";

export default function ContactPage({
  preselectedPackage = "",
  customMenuConsultation = false,
}) {
  const { tp } = usePublicLanguage();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    event_date: "",
    guest_count: "",
    budget_kes: "",
    package_name: preselectedPackage || "",
    is_custom_menu: Boolean(customMenuConsultation),
    custom_menu_notes: "",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      package_name: preselectedPackage || prev.package_name,
      is_custom_menu: Boolean(customMenuConsultation) || prev.is_custom_menu,
    }));
  }, [preselectedPackage, customMenuConsultation]);

  const handleChange = (field) => (e) => {
    const value =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    const formattedMessage = formData.is_custom_menu
      ? [
          "[CUSTOM MENU CONSULTATION]",
          formData.package_name ? `Service/Menu: ${formData.package_name}` : "",
          formData.guest_count ? `Guests: ${formData.guest_count}` : "",
          formData.budget_kes ? `Budget (KES): ${formData.budget_kes}` : "",
          formData.custom_menu_notes
            ? `Custom Menu Notes: ${formData.custom_menu_notes}`
            : "",
          formData.message ? `Event Details: ${formData.message}` : "",
        ]
          .filter(Boolean)
          .join("\n")
      : [
          formData.package_name ? `Service/Menu: ${formData.package_name}` : "",
          formData.guest_count ? `Guests: ${formData.guest_count}` : "",
          formData.budget_kes ? `Budget (KES): ${formData.budget_kes}` : "",
          formData.message || "",
        ]
          .filter(Boolean)
          .join("\n");

    try {
      await cateringApi.createInquiry({
        full_name: formData.name,
        phone: formData.phone,
        email: formData.email,
        event_date: formData.event_date || null,
        guest_count: formData.guest_count ? Number(formData.guest_count) : null,
        package_interest: formData.package_name,
        custom_menu_requested: formData.is_custom_menu,
        message: formattedMessage,
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(err?.message || tp("inquirySubmitError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-8 md:py-12 max-w-3xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1
          className="text-3xl md:text-4xl font-extrabold"
          style={{ color: "var(--gk-text-heading)" }}
        >
          {formData.is_custom_menu
            ? tp("customMenuConsultationHeading")
            : tp("contactHeading")}
        </h1>
        <p
          className="text-sm md:text-base"
          style={{ color: "var(--gk-text-body)" }}
        >
          {formData.is_custom_menu
            ? tp("customMenuConsultationSubtitle")
            : tp("contactSubtitle")}
        </p>
      </div>

      {submitted ? (
        <div
          className="rounded-2xl p-6 md:p-8 space-y-3"
          style={{
            backgroundColor: "var(--gk-surface)",
            border: "1px solid var(--gk-border-subtle)",
          }}
        >
          <h2
            className="text-xl font-bold"
            style={{ color: "var(--gk-text-heading)" }}
          >
            {tp("inquirySubmittedHeading")}
          </h2>
          <p className="text-sm" style={{ color: "var(--gk-text-body)" }}>
            {tp("inquirySubmittedMessage")}
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setFormData((prev) => ({
                ...prev,
                message: "",
                custom_menu_notes: "",
              }));
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border-0"
            style={{
              backgroundColor: "var(--gk-red)",
              color: "#ffffff",
            }}
          >
            {tp("sendAnotherInquiryCta")}
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl p-6 md:p-8 space-y-5"
          style={{
            backgroundColor: "var(--gk-surface)",
            border: "1px solid var(--gk-border-subtle)",
          }}
        >
          {errorMsg && (
            <div
              className="p-3 rounded-xl text-sm font-medium"
              style={{
                backgroundColor: "var(--gk-red-soft)",
                color: "var(--gk-red)",
              }}
            >
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 text-sm font-semibold">
              <span style={{ color: "var(--gk-text-heading)" }}>
                {tp("fullNameLabel")} *
              </span>
              <input
                type="text"
                required
                value={formData.name}
                onChange={handleChange("name")}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm"
                style={{
                  border: "1px solid var(--gk-border-subtle)",
                  backgroundColor: "transparent",
                  color: "var(--gk-text-body)",
                }}
              />
            </label>

            <label className="block space-y-1.5 text-sm font-semibold">
              <span style={{ color: "var(--gk-text-heading)" }}>
                {tp("phoneNumberLabel")} *
              </span>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={handleChange("phone")}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm"
                style={{
                  border: "1px solid var(--gk-border-subtle)",
                  backgroundColor: "transparent",
                  color: "var(--gk-text-body)",
                }}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 text-sm font-semibold">
              <span style={{ color: "var(--gk-text-heading)" }}>
                {tp("emailAddressLabel")}
              </span>
              <input
                type="email"
                value={formData.email}
                onChange={handleChange("email")}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm"
                style={{
                  border: "1px solid var(--gk-border-subtle)",
                  backgroundColor: "transparent",
                  color: "var(--gk-text-body)",
                }}
              />
            </label>

            <label className="block space-y-1.5 text-sm font-semibold">
              <span style={{ color: "var(--gk-text-heading)" }}>
                {tp("eventDateLabel")}
              </span>
              <input
                type="date"
                value={formData.event_date}
                onChange={handleChange("event_date")}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm"
                style={{
                  border: "1px solid var(--gk-border-subtle)",
                  backgroundColor: "transparent",
                  color: "var(--gk-text-body)",
                }}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5 text-sm font-semibold">
              <span style={{ color: "var(--gk-text-heading)" }}>
                {tp("guestCountLabel")}
              </span>
              <input
                type="number"
                min="1"
                value={formData.guest_count}
                onChange={handleChange("guest_count")}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm"
                style={{
                  border: "1px solid var(--gk-border-subtle)",
                  backgroundColor: "transparent",
                  color: "var(--gk-text-body)",
                }}
              />
            </label>

            <label className="block space-y-1.5 text-sm font-semibold">
              <span style={{ color: "var(--gk-text-heading)" }}>
                {tp("budgetKesLabel")}
              </span>
              <input
                type="number"
                min="0"
                step="500"
                value={formData.budget_kes}
                onChange={handleChange("budget_kes")}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm"
                style={{
                  border: "1px solid var(--gk-border-subtle)",
                  backgroundColor: "transparent",
                  color: "var(--gk-text-body)",
                }}
              />
            </label>

            <label className="block space-y-1.5 text-sm font-semibold">
              <span style={{ color: "var(--gk-text-heading)" }}>
                {tp("serviceOrMenuLabel")}
              </span>
              <input
                type="text"
                value={formData.package_name}
                onChange={handleChange("package_name")}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm"
                style={{
                  border: "1px solid var(--gk-border-subtle)",
                  backgroundColor: "transparent",
                  color: "var(--gk-text-body)",
                }}
              />
            </label>
          </div>

          <label className="flex items-center gap-2.5 text-sm font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_custom_menu}
              onChange={handleChange("is_custom_menu")}
            />
            <span style={{ color: "var(--gk-text-heading)" }}>
              {tp("customMenuConsultationCheckbox")}
            </span>
          </label>

          {formData.is_custom_menu && (
            <label className="block space-y-1.5 text-sm font-semibold">
              <span style={{ color: "var(--gk-text-heading)" }}>
                {tp("customMenuNotesLabel")}
              </span>
              <textarea
                rows={3}
                value={formData.custom_menu_notes}
                onChange={handleChange("custom_menu_notes")}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm"
                style={{
                  border: "1px solid var(--gk-border-subtle)",
                  backgroundColor: "transparent",
                  color: "var(--gk-text-body)",
                }}
              />
            </label>
          )}

          <label className="block space-y-1.5 text-sm font-semibold">
            <span style={{ color: "var(--gk-text-heading)" }}>
              {tp("additionalNotesLabel")}
            </span>
            <textarea
              rows={4}
              value={formData.message}
              onChange={handleChange("message")}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm"
              style={{
                border: "1px solid var(--gk-border-subtle)",
                backgroundColor: "transparent",
                color: "var(--gk-text-body)",
              }}
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl text-sm font-bold cursor-pointer border-0"
            style={{
              backgroundColor: "var(--gk-red)",
              color: "#ffffff",
            }}
          >
            {submitting
              ? tp("submittingLabel")
              : formData.is_custom_menu
              ? tp("submitCustomMenuConsultationCta")
              : tp("submitInquiryCta")}
          </button>
        </form>
      )}
    </section>
  );
}