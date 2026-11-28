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
      await usersApi.updateRole(targetUser.id, { is_active: !targetUser.is_active });
      setFeedback(
        `${targetUser.username} is now ${!targetUser.is_active ? "active" : "inactive"}.`
      );
      await onUsersChanged();
    } catch (err) {
      setError(err.message || "Could not update user status.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">
            Team &amp; User Accounts
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Admins can create events and trigger STK Push; Staff can view schedules and record manual payments.
          </p>
        </div>
        <span className="text-xs font-medium text-stone-500">
          {users.length} account(s)
        </span>
      </div>

      {feedback && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="overflow-x-auto border border-stone-200 rounded-lg">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-100 text-stone-600 text-xs uppercase">
            <tr>
              <th className="py-2.5 px-3">Username</th>
              <th className="py-2.5 px-3">Email</th>
              <th className="py-2.5 px-3">Roles</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {users.map((u) => {
              const roles = Array.isArray(u.roles) ? u.roles : [];
              const primaryRole = roles.includes("Admin") ? "Admin" : "Staff";
              const isSelf = currentUser && currentUser.id === u.id;

              return (
                <tr key={u.id} className="hover:bg-stone-50/70">
                  <td className="py-2.5 px-3 font-medium text-stone-900">
                    {u.username}
                    {u.is_superuser && (
                      <span className="ml-2 inline-block rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-xs font-medium">
                        Superuser
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-stone-600">{u.email || "—"}</td>
                  <td className="py-2.5 px-3">
                    <span className="inline-block rounded-full bg-stone-100 text-stone-800 px-2.5 py-0.5 text-xs font-medium">
                      {roles.length > 0 ? roles.join(", ") : "Staff"}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        u.is_active
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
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
                        className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs text-stone-800 disabled:opacity-60"
                      >
                        <option value="Admin">Admin</option>
                        <option value="Staff">Staff</option>
                      </select>

                      <button
                        type="button"
                        disabled={busyId === u.id || isSelf || u.is_superuser}
                        onClick={() => handleToggleActive(u)}
                        className="rounded-md bg-stone-200 hover:bg-stone-300 disabled:opacity-50 text-stone-800 text-xs font-medium px-2.5 py-1 transition cursor-pointer disabled:cursor-not-allowed"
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
