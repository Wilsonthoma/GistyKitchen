export default function SummaryCards({ summary }) {
  if (!summary) return null;

  return (
    <section
      aria-label="Payment Summary"
      className="grid grid-cols-1 sm:grid-cols-3 gap-4"
    >
      <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs">
        <span className="text-xs font-medium uppercase tracking-wide text-stone-500">
          Unpaid Deposits
        </span>
        <p className="text-2xl font-bold text-stone-900 mt-1.5">
          KES {summary.unpaid_deposits_total}
        </p>
        <span className="text-xs text-stone-500 mt-1 block">
          {summary.unpaid_deposits_count} installment(s)
        </span>
      </div>

      <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs">
        <span className="text-xs font-medium uppercase tracking-wide text-stone-500">
          Upcoming Balances
        </span>
        <p className="text-2xl font-bold text-stone-900 mt-1.5">
          KES {summary.upcoming_balances_total}
        </p>
        <span className="text-xs text-stone-500 mt-1 block">
          {summary.upcoming_balances_count} installment(s)
        </span>
      </div>

      <div className="bg-white border border-stone-200 border-l-4 border-l-red-600 rounded-xl p-5 shadow-xs">
        <span className="text-xs font-medium uppercase tracking-wide text-red-700">
          Overdue Payments
        </span>
        <p className="text-2xl font-bold text-stone-900 mt-1.5">
          KES {summary.overdue_total}
        </p>
        <span className="text-xs text-stone-500 mt-1 block">
          {summary.overdue_count} installment(s)
        </span>
      </div>
    </section>
  );
}