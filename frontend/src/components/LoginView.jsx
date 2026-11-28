import { useState } from "react";
import { authApi } from "../api/client";

export default function LoginView({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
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
        <div className="space-y-1">
          <span className="gk-badge-red">GistyKitchen Portal</span>
          <h1 className="text-3xl pt-1">Team Sign In</h1>
          <p className="text-sm leading-relaxed">
            Sign in with your Admin or Staff account to manage catering events and M-Pesa installments in KES.
          </p>
        </div>

        {error && (
          <div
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
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "var(--gk-border)",
              backgroundColor: "var(--gk-white)",
            }}
          />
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