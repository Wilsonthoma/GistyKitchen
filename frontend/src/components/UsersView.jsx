import { useState } from "react";
import { usersApi } from "../api/client";

export default function UsersView({ users, currentUser, onUsersChanged }) {
  const [newUsername, setNewUsername] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("Staff");
  const [creating, setCreating] = useState(false);

  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  async function handleCreateUser(e) {
    e.preventDefault();
    setCreating(true);
    setFeedback("");
    setError("");
    try {
      await usersApi.create({
        username: newUsername.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
      });
      setFeedback(`Created ${newRole} account for ${newUsername.trim()}.`);
      setNewUsername("");
      setNewEmail("");
      setNewPassword("");
      setNewRole("Staff");
      await onUsersChanged();
    } catch (err) {
      setError(err.message || "Could not create team account.");
    } finally {
      setCreating(false);
    }
  }

  async function handleRoleChange(targetUser, nextRole) {
    setBusyId(targetUser.id);
    setFeedback("");
    setError("");
    try {
      await usersApi.updateRole(targetUser.id, { role: nextRole });
      setFeedback(`Updated ${targetUser.username} role to ${nextRole}.`);
      await onUsersChanged();
    } catch (err) {
      setError(err.message || "Could not update user role.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleActive(targetUser) {
    setBusyId(targetUser.id);
    setFeedback("");
    setError("");
    try {
      await usersApi.updateRole(targetUser.id, {
        is_active: !targetUser.is_active,
      });
      setFeedback(
        `${targetUser.username} is now ${
          !targetUser.is_active ? "active" : "inactive"
        }.`
      );
      await onUsersChanged();
    } catch (err) {
      setError(err.message || "Could not update user status.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreateUser} className="gk-card p-6 space-y-4">
        <div>
          <span className="gk-badge-red">Owner Provisioning</span>
          <h2 className="text-2xl pt-1">Create Staff or Admin Account</h2>
          <p className="text-xs mt-0.5">
            Only the Admin (organization owner) creates team accounts and assigns operational responsibilities.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block space-y-1">
            <span className="text-sm font-bold">Username</span>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="staff_mary"
              required
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{
                borderColor: "var(--gk-border)",
                backgroundColor: "var(--gk-white)",
              }}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-bold">Email</span>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="mary@gistykitchen.co.ke"
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{
                borderColor: "var(--gk-border)",
                backgroundColor: "var(--gk-white)",
              }}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-bold">Temporary Password</span>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 8 characters"
              minLength={8}
              required
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{
                borderColor: "var(--gk-border)",
                backgroundColor: "var(--gk-white)",
              }}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-bold">Role</span>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm font-bold"
              style={{
                borderColor: "var(--gk-border)",
                backgroundColor: "var(--gk-white)",
              }}
            >
              <option value="Staff">Staff</option>
              <option value="Admin">Admin</option>
            </select>
          </label>
        </div>

        <button
          type="submit"
          disabled={creating}
          className="gk-btn gk-btn-red"
        >
          {creating ? "Creating Account..." : "Create Account"}
        </button>
      </form>

      <section className="gk-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="gk-badge-black">Access Control</span>
            <h2 className="text-2xl pt-1">Team &amp; User Accounts</h2>
            <p className="text-xs mt-0.5">
              Admins manage events, STK Push, analytics, and team accounts; Staff view schedules and record manual payments.
            </p>
          </div>
          <span className="gk-badge-red">{users.length} account(s)</span>
        </div>

        {feedback && (
          <div
            className="rounded-lg p-3.5 text-sm font-bold border"
            style={{
              backgroundColor: "var(--gk-surface)",
              borderColor: "var(--gk-black)",
              color: "var(--gk-black)",
            }}
          >
            {feedback}
          </div>
        )}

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

        <div
          className="overflow-x-auto rounded-lg border"
          style={{ borderColor: "var(--gk-border)" }}
        >
          <table className="w-full text-sm text-left">
            <thead
              style={{
                backgroundColor: "var(--gk-black)",
                color: "var(--gk-white)",
              }}
            >
              <tr className="text-xs uppercase">
                <th className="py-2.5 px-3">Username</th>
                <th className="py-2.5 px-3">Email</th>
                <th className="py-2.5 px-3">Roles</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const roles = Array.isArray(u.roles) ? u.roles : [];
                const primaryRole = roles.includes("Admin") ? "Admin" : "Staff";
                const isSelf = currentUser && currentUser.id === u.id;

                return (
                  <tr
                    key={u.id}
                    className="border-t"
                    style={{ borderColor: "var(--gk-border)" }}
                  >
                    <td className="py-2.5 px-3 font-bold">
                      {u.username}
                      {u.is_superuser && (
                        <span className="gk-badge-red ml-2">Superuser</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">{u.email || "—"}</td>
                    <td className="py-2.5 px-3">
                      <span className="gk-badge-black">
                        {roles.length > 0 ? roles.join(", ") : "Staff"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={u.is_active ? "gk-badge-black" : "gk-badge-red"}>
                        {u.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Role for ${u.username}`}
                          value={primaryRole}
                          disabled={busyId === u.id || u.is_superuser}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                          className="rounded-lg border px-2 py-1 text-xs font-bold disabled:opacity-60"
                          style={{
                            borderColor: "var(--gk-border)",
                            backgroundColor: "var(--gk-white)",
                          }}
                        >
                          <option value="Admin">Admin</option>
                          <option value="Staff">Staff</option>
                        </select>

                        <button
                          type="button"
                          disabled={busyId === u.id || isSelf || u.is_superuser}
                          onClick={() => handleToggleActive(u)}
                          className="gk-btn gk-btn-black text-xs py-1 px-2.5"
                        >
                          {u.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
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