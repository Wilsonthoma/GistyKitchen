import { usePublicLanguage } from "../../context/PublicLanguageContext";

export default function NotFoundPage({ onNavigate }) {
  const { tp } = usePublicLanguage();

  return (
    <section className="gk-page flex w-full min-w-0 items-center justify-center px-4 py-12 sm:px-8">
      <div
        className="w-full max-w-2xl rounded-3xl border p-6 text-center sm:p-10"
        style={{
          backgroundColor: "var(--gk-surface)",
          borderColor: "var(--gk-border-subtle)",
        }}
      >
        <p
          className="text-6xl font-black tracking-tight sm:text-8xl"
          style={{ color: "var(--gk-red)" }}
          aria-hidden="true"
        >
          404
        </p>
        <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">
          {tp("notFoundHeading")}
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed sm:text-base">
          {tp("notFoundMessage")}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate?.("home")}
            className="gk-btn gk-btn-red"
          >
            {tp("notFoundHomeCta")}
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.("services")}
            className="gk-btn gk-btn-surface"
          >
            {tp("notFoundServicesCta")}
          </button>
        </div>
      </div>
    </section>
  );
}
