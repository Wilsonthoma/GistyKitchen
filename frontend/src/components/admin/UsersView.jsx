import { useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import { usersApi } from "../../api/client";

const ROLE_OPTIONS = ["Admin", "Staff"];

export default function UsersView({ users, currentUser, onUsersChanged }) {
  const { tp } = usePublicLanguage();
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
      setFeedback(`${tp("Added user")} "${username.trim()}".`);
      setUsername("");
      setEmail("");
      setPassword("");
      setRole("Staff");
      if (onUsersChanged) await onUsersChanged();
    } catch (err) {
      setError(err?.message || tp("Could not create user."));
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
      setFeedback(
        `${tp("Updated")} ${targetUser.username} ${tp("to")} ${tp(nextRole)}.`
      );
      if (onUsersChanged) await onUsersChanged();
    } catch (err) {
      setError(err?.message || tp("Could not update role."));
    } finally {
      setBusyId(null);
    }
  }

  const inputStyle = {
    borderColor: "var(--gk-border)",
    backgroundColor: "var(--gk-white)",
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreateUser} className="gk-card p-6 space-y-4">
        <h3 className="text-lg font-extrabold">{tp("Add Team Account")}</h3>

        {feedback && (
          <div
            role="status"
            className="rounded-lg border px-4 py-2.5 text-xs font-bold"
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
            className="rounded-lg border px-4 py-2.5 text-xs font-bold"
            style={{
              backgroundColor: "var(--gk-red-soft)",
              borderColor: "var(--gk-red)",
            }}
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block space-y-1">
            <span className="text-xs font-bold">{tp("Username")}</span>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={inputStyle}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">{tp("Email")}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={inputStyle}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">{tp("Password")}</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={inputStyle}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold">{tp("Role")}</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm font-semibold"
              style={inputStyle}
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {tp(opt)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={creating}
            className="gk-btn gk-btn-red px-5 py-2 text-xs font-extrabold"
          >
            {creating ? tp("Adding...") : tp("Create Account")}
          </button>
        </div>
      </form>

      <section className="gk-card p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold">{tp("Accounts")}</h3>
          <span className="text-xs font-bold tabular-nums opacity-70">
            {safeUsers.length} {tp("total")}
          </span>
        </div>

        <div
          className="overflow-x-auto rounded-xl border"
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
                <th className="py-3 px-4">{tp("User")}</th>
                <th className="py-3 px-4">{tp("Email")}</th>
                <th className="py-3 px-4">{tp("Role")}</th>
                <th className="py-3 px-4">{tp("Access")}</th>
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
                  <tr
                    key={u.id}
                    className="border-t"
                    style={{ borderColor: "var(--gk-border)" }}
                  >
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
                        {tp(activeRole)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`${tp("Role for")} ${u.username}`}
                        value={activeRole}
                        disabled={busyId === u.id || isSelf}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        className="rounded-lg border px-2.5 py-1 text-xs font-bold disabled:opacity-60"
                        style={inputStyle}
                      >
                        {ROLE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {tp(opt)}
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