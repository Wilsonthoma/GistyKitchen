import { useEffect, useMemo, useState } from "react";
import { cateringApi } from "../../api/client";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { useCatalog } from "../../hooks/useCatalog";

export default function ContactPage({ preselectedPackage = "" }) {
  const { publicLang, tp } = usePublicLanguage();
  const { packages, services, event_categories, currency } = useCatalog();

  const topicOptions = useMemo(() => {
    const items = [];
    packages.forEach((p) => {
      items.push({
        value: p.name,
        label: `${p.name} (${currency} ${Number(p.price_kes).toLocaleString()}${
          p.per_guest ? " / guest" : ""
        })`,
      });
    });
    services.forEach((s) => {
      if (!items.some((i) => i.value === s.title)) {
        items.push({ value: s.title, label: s.title });
      }
    });
    event_categories.forEach((c) => {
      if (!items.some((i) => i.value === c.name)) {
        items.push({ value: c.name, label: c.name });
      }
    });
    if (
      preselectedPackage &&
      !items.some((i) => i.value === preselectedPackage)
    ) {
      items.unshift({ value: preselectedPackage, label: preselectedPackage });
    }
    return items;
  }, [packages, services, event_categories, currency, preselectedPackage]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [pkg, setPkg] = useState(preselectedPackage || "");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (preselectedPackage) {
      setPkg(preselectedPackage);
    } else if (!pkg && topicOptions.length > 0) {
      setPkg(topicOptions[0].value);
    }
  }, [preselectedPackage, topicOptions, pkg]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setSubmittedRef("");
    setError("");

    const selectedTopic =
      pkg.trim() || topicOptions[0]?.value || "Custom Event Catering";

    try {
      const created = await cateringApi.submitInquiry({
        name: name.trim(),
        phone: phone.trim(),
        event_date: eventDate,
        package_topic: selectedTopic,
        message: message.trim(),
      });

      const refId = created?.id ? `#${created.id} — ` : "";
      const refName = created?.name || name.trim();
      const refTopic = created?.package_topic || selectedTopic;
      const refDate = created?.event_date || eventDate;

      setSubmittedRef(
        refDate
          ? `${refId}${refName} (${refTopic}, ${refDate})`
          : `${refId}${refName} (${refTopic})`
      );
      setName("");
      setPhone("");
      setEventDate("");
      setMessage("");
    } catch (err) {
      setError(
        err?.message ||
          (publicLang === "sw"
            ? "Hatukuweza kutuma swali lako sasa. Tafadhali jaribu tena."
            : "Could not submit your inquiry. Please try again.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  const heading = tp("contactTitle");
  const subtitle = tp("contactSubtitle");

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="gk-surface-card min-w-0 max-w-full space-y-5 p-6 sm:p-8 lg:col-span-2"
        >
          <header className="min-w-0 max-w-full space-y-2 text-center lg:text-left">
            <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
              {heading && heading !== "contactTitle" ? heading : "Book Your Event"}
            </h1>
            {subtitle && subtitle !== "contactSubtitle" && (
              <p className="text-sm leading-relaxed break-words">{subtitle}</p>
            )}
          </header>

          {submittedRef && (
            <div
              role="status"
              className="rounded-lg border p-4 text-sm font-bold break-words"
              style={{
                backgroundColor: "var(--gk-surface)",
                borderColor: "var(--gk-black)",
                color: "var(--gk-black)",
              }}
            >
              {submittedRef}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border p-4 text-sm font-bold break-words"
              style={{
                backgroundColor: "var(--gk-red-soft)",
                borderColor: "var(--gk-red)",
                color: "var(--gk-red)",
              }}
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block min-w-0 space-y-1.5">
              <span className="text-sm font-bold">{tp("contactName")}</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Grace Wanjiku"
                required
                className="w-full min-w-0 rounded-lg border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: "var(--gk-surface)",
                  borderColor: "var(--gk-border, currentColor)",
                }}
              />
            </label>

            <label className="block min-w-0 space-y-1.5">
              <span className="text-sm font-bold">{tp("contactPhone")}</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0712345678 or 254712345678"
                required
                className="w-full min-w-0 rounded-lg border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: "var(--gk-surface)",
                  borderColor: "var(--gk-border, currentColor)",
                }}
              />
            </label>

            <label className="block min-w-0 space-y-1.5">
              <span className="text-sm font-bold">{tp("contactDate")}</span>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                required
                className="w-full min-w-0 rounded-lg border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: "var(--gk-surface)",
                  borderColor: "var(--gk-border, currentColor)",
                }}
              />
            </label>

            <label className="block min-w-0 space-y-1.5">
              <span className="text-sm font-bold">{tp("contactPackage")}</span>
              {topicOptions.length > 0 ? (
                <select
                  value={pkg}
                  onChange={(e) => setPkg(e.target.value)}
                  required
                  className="w-full min-w-0 rounded-lg border px-3.5 py-2.5 text-sm font-semibold"
                  style={{
                    backgroundColor: "var(--gk-surface)",
                    borderColor: "var(--gk-border, currentColor)",
                  }}
                >
                  {topicOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={pkg}
                  onChange={(e) => setPkg(e.target.value)}
                  placeholder="Custom Event Catering"
                  required
                  className="w-full min-w-0 rounded-lg border px-3.5 py-2.5 text-sm"
                  style={{
                    backgroundColor: "var(--gk-surface)",
                    borderColor: "var(--gk-border, currentColor)",
                  }}
                />
              )}
            </label>
          </div>

          <label className="block min-w-0 space-y-1.5">
            <span className="text-sm font-bold">{tp("contactMessage")}</span>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={tp("contactMessagePlaceholder")}
              className="w-full min-w-0 rounded-lg border px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: "var(--gk-surface)",
                borderColor: "var(--gk-border, currentColor)",
              }}
            />
          </label>

          <div className="pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="gk-btn gk-btn-red w-full sm:w-auto"
            >
              {submitting ? tp("contactSubmitting") : tp("contactSubmit")}
            </button>
          </div>
        </form>

        <aside className="gk-surface-card h-fit min-w-0 max-w-full space-y-4 p-6">
          <h2 className="text-xl font-bold break-words">
            {tp("contactDirectTitle")}
          </h2>
          <div className="space-y-3 text-sm break-words">
            <p>
              <strong>{tp("contactPhoneLabel")}:</strong> +254 712 345 678
            </p>
            <p>
              <strong>{tp("contactEmailLabel")}:</strong>{" "}
              bookings@gistykitchen.co.ke
            </p>
            <p>
              <strong>{tp("contactCurrencyLabel")}:</strong> KES · Africa/Nairobi
            </p>
            <p>
              <strong>{tp("contactPlanLabel")}:</strong> {tp("contactPlanValue")}
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}