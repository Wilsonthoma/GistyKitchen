import { useState } from "react";
import { authApi } from "../api/client";

export default function LoginView({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await authApi.csrf();
      const result = await authApi.login(username, password);
      onLoginSuccess(result.user);
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-stone-100">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white border border-stone-200 rounded-xl shadow-sm p-6 space-y-4"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            GistyKitchen Operations
          </p>
          <h1 className="text-2xl font-bold text-stone-900 mt-1">
            Admin &amp; Staff Sign In
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Sign in to manage catering events, 50/50 payment plans, and M-Pesa STK Push collections.
          </p>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-800">
            {error}
          </div>
        )}

        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-stone-700">Username</span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin_username"
            autoComplete="username"
            required
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-stone-700">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            required
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white font-medium py-2.5 px-4 text-sm transition cursor-pointer disabled:cursor-not-allowed"
        >
          {submitting ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}