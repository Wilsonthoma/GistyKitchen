import { useState } from "react";
import { authApi } from "../../api/client";
import logo from "../../assets/Gisty-Kitchen-Logo-Adaptive.svg";

export default function LoginView({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await authApi.csrf();
      const user = await authApi.login(username.trim(), password);
      onLoginSuccess(user);
    } catch (err) {
      setError(err.message || "Sign in failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-6 py-12">
      <form onSubmit={handleSubmit} className="gk-card p-8 space-y-5">
        <div className="flex justify-center">
          <img
            src={logo}
            alt="GistyKitchen logo"
            className="h-16 w-auto object-contain rounded-lg"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg p-3.5 text-sm font-bold border"
            style={{
              backgroundColor: "var(--gk-red-soft)",
              borderColor: "var(--gk-red)",
              color: "var(--gk-black)",
            }}
          >
            {error}
          </div>
        )}

        <label className="block space-y-1">
          <span className="text-sm font-bold">Username</span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-white)",
            }}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-bold">Password</span>
          <div className="relative flex items-center">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full rounded-lg border px-3 py-2 pr-10 text-sm"
              style={{
                borderColor: "var(--gk-border)",
                backgroundColor: "var(--gk-white)",
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-2.5 inline-flex items-center justify-center p-1 text-neutral-700 hover:text-black focus:outline-none"
            >
              {showPassword ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="gk-btn gk-btn-red w-full"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}
