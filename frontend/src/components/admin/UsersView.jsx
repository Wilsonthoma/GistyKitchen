import { useState } from "react";
import { usersApi } from "../../api/client";

const AVAILABLE_ROLES = ["Admin", "Staff"];

const EMPTY_FORM = {
  username: "",
  email: "",
  first_name: "",
  last_name: "",
  password: "",
  roles: ["Staff"],
  is_active: true,
};

function formatRoles(user) {
  if (Array.isArray(user?.roles) && user.roles.length > 0) {
    return user.roles.join(", ");
  }
  if (user?.is_superuser) {
    return "Admin (Superuser)";
  }
  return "Staff";
}

export default function UsersView({
  users = [],
  currentUser = null,
  onUsersChanged,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingUserId, setEditingUserId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [submitting, setSubmitting] = useState(false);
  const [busyUserId, setBusyUserId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const userList = Array.isArray(users) ? users : [];

  const filteredUsers = userList.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      String(u.username || "").toLowerCase().includes(q) ||
      String(u.email || "").toLowerCase().includes(q) ||
      `${u.first_name || ""} ${u.last_name || ""}`.toLowerCase().includes(q);

    const roles = Array.isArray(u.roles) ? u.roles : [];
    const matchesRole =
      roleFilter === "all" ||
      (roleFilter === "Admin" && (u.is_superuser || roles.includes("Admin"))) ||
      (roleFilter === "Staff" && !u.is_superuser && !roles.includes("Admin"));

    return matchesQuery && matchesRole;
  });

  function resetForm() {
    setEditingUserId(null);
    setForm(EMPTY_FORM);
  }

  function handleStartEdit(targetUser) {
    setError("");
    setNotice("");
    setEditingUserId(targetUser.id);
    const existingRoles =
      Array.isArray(targetUser.roles) && targetUser.roles.length > 0
        ? targetUser.roles
        : targetUser.is_superuser
          ? ["Admin"]
          : ["Staff"];

    setForm({
      username: targetUser.username || "",
      email: targetUser.email || "",
      first_name: targetUser.first_name || "",
      last_name: targetUser.last_name || "",
      password: "",
      roles: existingRoles,
      is_active: targetUser.is_active !== false,
    });
  }

  function handleToggleRole(roleName) {
    setForm((prev) => {
      const exists = prev.roles.includes(roleName);
      const nextRoles = exists
        ? prev.roles.filter((r) => r !== roleName)
        : [...prev.roles, roleName];
      return {
        ...prev,
        roles: nextRoles.length > 0 ? nextRoles : ["Staff"],
      };
    });
  }

  async function refreshUsers() {
    if (typeof onUsersChanged === "function") {
      await onUsersChanged();
    } else if (typeof usersApi?.list === "function") {
      await usersApi.list();
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        username: form.username.trim(),
        email: form.email.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        roles: form.roles,
        is_active: Boolean(form.is_active),
      };

      if (form.password.trim()) {
        payload.password = form.password;
      }

      if (editingUserId) {
        await usersApi.updateRole(editingUserId, payload);
        setNotice(`Updated account for ${payload.username}.`);
      } else {
        if (!payload.password) {
          throw new Error("Password is required when creating a new user.");
        }
        await usersApi.create(payload);
        setNotice(`Created user account for ${payload.username}.`);
      }

      resetForm();
      await refreshUsers();
    } catch (err) {
      setError(err?.message || "Failed to save user account.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(targetUser) {
    if (!targetUser?.id) return;
    if (currentUser && currentUser.id === targetUser.id) {
      setError("You cannot deactivate your own active session account.");
      return;
    }

    setBusyUserId(targetUser.id);
    setError("");
    setNotice("");

    try {
      const nextActive = targetUser.is_active === false;
      await usersApi.updateRole(targetUser.id, { is_active: nextActive });
      setNotice(
        `${targetUser.username} is now ${nextActive ? "active" : "inactive"}.`
      );
      await refreshUsers();
    } catch (err) {
      setError(err?.message || "Failed to update account status.");
    } finally {
      setBusyUserId(null);
    }
  }

  const activeCount = userList.filter((u) => u.is_active !== false).length;
  const adminCount = userList.filter(
    (u) => u.is_superuser || (Array.isArray(u.roles) && u.roles.includes("Admin"))
  ).length;

  return (
    <section
      className="w-full min-w-0 max-w-full space-y-6"
      aria-label="Portal Users Management"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            className="text-xl font-bold"
            style={{ fontFamily: "var(--gk-font-heading)" }}
          >
            Portal Users &amp; Roles
          </h2>
          <p className="text-xs opacity-80">
            Manage Admin and Staff access for the GistyKitchen portal (Africa/Nairobi).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="gk-badge-red">Total: {userList.length}</span>
          <span className="gk-badge-red">Active: {activeCount}</span>
          <span className="gk-badge-red">Admins: {adminCount}</span>
          <button
            type="button"
            onClick={refreshUsers}
            className="gk-btn gk-btn-white text-xs"
          >
            Refresh Users
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border p-4 text-sm font-bold"
          style={{
            backgroundColor: "var(--gk-red-soft)",
            borderColor: "var(--gk-red)",
            color: "var(--gk-red)",
          }}
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-lg border p-4 text-sm font-semibold"
          style={{
            backgroundColor: "var(--gk-surface)",
            borderColor: "var(--gk-border)",
          }}
        >
          {notice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="gk-card space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold">
            {editingUserId ? "Edit Portal User" : "Create Portal User"}
          </h3>
          {editingUserId && (
            <button
              type="button"
              onClick={resetForm}
              className="gk-btn gk-btn-white text-xs"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <input
            required
            type="text"
            placeholder="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className="gk-input"
          />

          <input
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="gk-input"
          />

          <input
            type="password"
            required={!editingUserId}
            placeholder={
              editingUserId
                ? "New password (leave blank to keep current)"
                : "Password"
            }
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="gk-input"
          />

          <input
            type="text"
            placeholder="First name"
            value={form.first_name}
            onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            className="gk-input"
          />

          <input
            type="text"
            placeholder="Last name"
            value={form.last_name}
            onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            className="gk-input"
          />

          <div className="flex flex-wrap items-center gap-4 px-1">
            {AVAILABLE_ROLES.map((role) => (
              <label key={role} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.roles.includes(role)}
                  onChange={() => handleToggleRole(role)}
                />
                {role}
              </label>
            ))}

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
              />
              Active
            </label>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="gk-btn gk-btn-red text-xs"
          >
            {submitting
              ? "Saving..."
              : editingUserId
                ? "Save Changes"
                : "Create User"}
          </button>
        </div>
      </form>

      <div className="gk-card space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            type="search"
            placeholder="Search by username, name, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="gk-input max-w-md flex-1"
          />

          <div className="flex items-center gap-2">
            {["all", "Admin", "Staff"].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setRoleFilter(filter)}
                className={`gk-btn text-xs ${
                  roleFilter === filter ? "gk-btn-red" : "gk-btn-white"
                }`}
              >
                {filter === "all" ? "All Roles" : filter}
              </button>
            ))}
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="py-8 text-center text-sm opacity-80">
            No matching portal users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="p-3">User</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Roles</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const fullName = `${u.first_name || ""} ${u.last_name || ""}`.trim();
                  const isActive = u.is_active !== false;
                  const isSelf = Boolean(currentUser && currentUser.id === u.id);

                  return (
                    <tr key={u.id ?? u.username} className="border-b border-white/5">
                      <td className="p-3">
                        <div className="font-semibold">{u.username}</div>
                        {fullName && (
                          <div className="text-xs opacity-75">{fullName}</div>
                        )}
                      </td>
                      <td className="p-3 text-xs">{u.email || "—"}</td>
                      <td className="p-3 text-xs">{formatRoles(u)}</td>
                      <td className="p-3 text-xs">
                        <span className={isActive ? "gk-badge-red" : "opacity-70"}>
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(u)}
                            className="gk-btn gk-btn-white text-xs"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={busyUserId === u.id || isSelf}
                            onClick={() => handleToggleActive(u)}
                            className="gk-btn gk-btn-white text-xs"
                            style={
                              isActive ? { color: "var(--gk-red)" } : undefined
                            }
                          >
                            {busyUserId === u.id
                              ? "Updating..."
                              : isActive
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}