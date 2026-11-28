import { useState } from "react";
import { usersApi } from "../api/client";

export default function UsersView({ users, currentUser, onUsersChanged }) {
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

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
    <section className="gk-card p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="gk-badge-red">Access Control</span>
          <h2 className="text-2xl pt-1">Team &amp; User Accounts</h2>
          <p className="text-xs mt-0.5">
            Admins create events and trigger M-Pesa STK Push; Staff view schedules and record manual payments.
          </p>
        </div>
        <span className="gk-badge-black">{users.length} account(s)</span>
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
  );
}