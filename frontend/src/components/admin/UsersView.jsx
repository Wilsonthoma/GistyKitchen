import { useState } from "react";
import { usersApi } from "../../api/client";

const ROLE_OPTIONS = ["Admin", "Staff"];

export default function UsersView({ users, currentUser, onUsersChanged }) {
  const safeUsers = Array.isArray(users) ? users : [];

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Staff");
  const [busyId, setBusyId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  async function handleCreateUser(e) {
    e.preventDefault();
    setFeedback("");
    setError("");
    setCreating(true);
    try {
      await usersApi.create({
        username: username.trim(),
        email: email.trim(),
        password,
        roles: [role],
      });
      setFeedback(`Added user "${username.trim()}".`);
      setUsername("");
      setEmail("");
      setPassword("");
      setRole("Staff");
      if (onUsersChanged) await onUsersChanged();
    } catch (err) {
      setError(err?.message || "Could not create user.");
    } finally {
      setCreating(false);
    }
  }

  async function handleRoleChange(targetUser, nextRole) {
    setBusyId(targetUser.id);
    setFeedback("");
    setError("");
    try {
      await usersApi.updateRole(targetUser.id, { roles: [nextRole] });
      setFeedback(`Updated ${targetUser.username} to ${nextRole}.`);
      if (onUsersChanged) await onUsersChanged();
    } catch (err) {
      setError(err?.message || "Could not update role.");
    } finally {
      setBusyId(null);
    }
  }

  const inputStyle = {
    borderColor: "var(--gk-border)",
    backgroundColor: "var(--gk-white)",
  };

  const inputClass =
    "w-full min-w-0 rounded-lg border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-sm";

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <form
        onSubmit={handleCreateUser}
        className="gk-card p-3 sm:p-6 space-y-3 sm:space-y-4 min-w-0"
      >
        <h3 className="text-sm sm:text-lg font-extrabold break-words">
          Add Team Account
        </h3>

        {feedback && (
          <div
            role="status"
            className="rounded-lg border px-2.5 sm:px-4 py-1.5 sm:py-2.5 text-[11px] sm:text-xs font-bold break-words"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-black)",
            }}
          >
            {feedback}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-lg border px-2.5 sm:px-4 py-1.5 sm:py-2.5 text-[11px] sm:text-xs font-bold break-words"
            style={{
              backgroundColor: "var(--gk-red-soft)",
              borderColor: "var(--gk-red)",
            }}
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 min-w-0">
          <label className="block space-y-1 min-w-0">
            <span className="text-[10px] sm:text-xs font-bold">Username</span>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={inputClass}
              style={inputStyle}
            />
          </label>

          <label className="block space-y-1 min-w-0">
            <span className="text-[10px] sm:text-xs font-bold">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              style={inputStyle}
            />
          </label>

          <label className="block space-y-1 min-w-0">
            <span className="text-[10px] sm:text-xs font-bold">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              style={inputStyle}
            />
          </label>

          <label className="block space-y-1 min-w-0">
            <span className="text-[10px] sm:text-xs font-bold">Role</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={`${inputClass} font-semibold`}
              style={inputStyle}
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={creating}
            className="gk-btn gk-btn-red w-full sm:w-auto px-3 sm:px-5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-extrabold"
          >
            {creating ? "Adding..." : "Create Account"}
          </button>
        </div>
      </form>

      <section className="gk-card p-3 sm:p-6 space-y-2.5 sm:space-y-3 min-w-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <h3 className="text-sm sm:text-lg font-extrabold break-words">
            Accounts
          </h3>
          <span className="text-[10px] sm:text-xs font-bold tabular-nums opacity-70 shrink-0">
            {safeUsers.length} total
          </span>
        </div>

        {/* Mobile: card grid */}
        <div className="grid grid-cols-1 gap-2 sm:hidden min-w-0">
          {safeUsers.map((u) => {
            const activeRole =
              Array.isArray(u.roles) && u.roles.length > 0
                ? u.roles[0]
                : u.is_superuser
                ? "Admin"
                : "Staff";
            const isSelf =
              currentUser?.id === u.id ||
              currentUser?.username === u.username;

            return (
              <div
                key={u.id}
                className="rounded-lg border p-2.5 space-y-1.5 min-w-0"
                style={{
                  borderColor: "var(--gk-border)",
                  backgroundColor: "var(--gk-surface)",
                }}
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span className="font-extrabold text-xs break-words min-w-0">
                    {u.username}
                  </span>
                  <span
                    className={`text-[10px] shrink-0 ${
                      activeRole === "Admin"
                        ? "gk-badge-red"
                        : "gk-badge-black"
                    }`}
                  >
                    {activeRole}
                  </span>
                </div>
                <p className="text-[10px] opacity-75 break-words leading-snug">
                  {u.email || "—"}
                </p>
                <select
                  aria-label={`Role for ${u.username}`}
                  value={activeRole}
                  disabled={busyId === u.id || isSelf}
                  onChange={(e) => handleRoleChange(u, e.target.value)}
                  className="w-full rounded-lg border px-2 py-1 text-[10px] font-bold disabled:opacity-60"
                  style={inputStyle}
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>

        {/* Tablet+: original table */}
        <div
          className="hidden sm:block overflow-x-auto rounded-xl border"
          style={{ borderColor: "var(--gk-border)" }}
        >
          <table className="w-full text-sm text-left">
            <thead
              style={{
                backgroundColor: "var(--gk-black)",
                color: "var(--gk-white)",
              }}
            >
              <tr className="text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Access</th>
              </tr>
            </thead>
            <tbody>
              {safeUsers.map((u) => {
                const activeRole =
                  Array.isArray(u.roles) && u.roles.length > 0
                    ? u.roles[0]
                    : u.is_superuser
                    ? "Admin"
                    : "Staff";
                const isSelf =
                  currentUser?.id === u.id ||
                  currentUser?.username === u.username;

                return (
                  <tr key={u.id}>
                    <td className="py-3 px-4 font-bold">{u.username}</td>
                    <td className="py-3 px-4 text-xs opacity-80">
                      {u.email || "—"}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={
                          activeRole === "Admin"
                            ? "gk-badge-red"
                            : "gk-badge-black"
                        }
                      >
                        {activeRole}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Role for ${u.username}`}
                        value={activeRole}
                        disabled={busyId === u.id || isSelf}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        className="rounded-lg border px-2.5 py-1 text-xs font-bold disabled:opacity-60"
                        style={inputStyle}
                      >
                        {ROLE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}