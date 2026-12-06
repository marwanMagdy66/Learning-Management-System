import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Eye,
  Info,
  Loader2,
  Pencil,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { AdminDashboardLayout } from "@/components/dashboard/AdminDashboardLayout";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { ConfirmDialog } from "@/components/instructor/ConfirmDialog";
import { formatUpdated } from "@/components/instructor/courseDisplay";
import { useAuth } from "@/context/AuthContext";
import {
  useAdminUsers,
  type AdminUserRoleFilter,
  type AdminUserSort,
} from "@/hooks/useAdminUsers";
import { adminService } from "@/services/adminService";
import { getErrorMessage } from "@/services/apiClient";
import type { BackendUser } from "@/types";

const fieldClass =
  "w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-brand-950 outline-none transition placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10";

const roleBadge = (role: string) => {
  if (role === "ADMIN") return "bg-brand-900 text-white";
  if (role === "INSTRUCTOR") return "bg-violet-100 text-violet-800";
  return "bg-slate-100 text-slate-700";
};

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const {
    paginatedUsers,
    totalFiltered,
    isLoading,
    error,
    retry,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    sort,
    setSort,
    page,
    setPage,
    totalPages,
    createUser,
    updateUser,
    deleteUser,
  } = useAdminUsers(10);

  const [actionError, setActionError] = useState<string | null>(null);

  // User Details modal
  const [detailUser, setDetailUser] = useState<BackendUser | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Create User modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", email: "", password: "" });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Edit User modal
  const [editTarget, setEditTarget] = useState<BackendUser | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "" });
  const [updating, setUpdating] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Delete User confirm
  const [deleteTarget, setDeleteTarget] = useState<BackendUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleOpenDetails = async (user: BackendUser) => {
    setDetailUser(user);
    setDetailLoading(true);
    try {
      const fresh = await adminService.getUserById(user.id);
      setDetailUser(fresh);
    } catch {
      // Keep the row data if refresh fails
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (createForm.name.trim().length < 2) {
      setCreateError("Name must be at least 2 characters.");
      return;
    }
    if (!createForm.email.trim()) {
      setCreateError("Email is required.");
      return;
    }
    if (createForm.password.length < 8) {
      setCreateError("Password must be at least 8 characters.");
      return;
    }

    setCreating(true);
    setCreateError(null);
    try {
      await createUser({
        name: createForm.name.trim(),
        email: createForm.email.trim(),
        password: createForm.password,
      });
      setCreateForm({ name: "", email: "", password: "" });
      setCreateOpen(false);
    } catch (err: unknown) {
      setCreateError(getErrorMessage(err, "Failed to create user."));
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = (user: BackendUser) => {
    setEditTarget(user);
    setEditForm({
      name: user.name ?? "",
      email: user.email ?? "",
      phone: user.phone ?? "",
    });
    setEditError(null);
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    if (editForm.name.trim().length < 2) {
      setEditError("Name must be at least 2 characters.");
      return;
    }

    setUpdating(true);
    setEditError(null);
    try {
      await updateUser(editTarget.id, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        ...(editForm.phone.trim() ? { phone: editForm.phone.trim() } : {}),
      });
      setEditTarget(null);
    } catch (err: unknown) {
      setEditError(getErrorMessage(err, "Failed to update user."));
    } finally {
      setUpdating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError(null);
    try {
      await deleteUser(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err: unknown) {
      setActionError(getErrorMessage(err, "Failed to delete user."));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns: DataTableColumn<BackendUser>[] = [
    {
      key: "name",
      header: "User",
      render: (row) => (
        <div>
          <p className="font-extrabold text-brand-950">{row.name}</p>
          <p className="text-[11px] text-muted">{row.email}</p>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (row) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${roleBadge(
            row.role,
          )}`}
        >
          {row.role}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Joined",
      render: (row) => <span className="text-slate-500">{formatUpdated(row.createdAt)}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => handleOpenDetails(row)}
            className="grid size-8 place-items-center rounded-lg border border-line text-slate-500 hover:bg-slate-100 hover:text-brand-950"
            title="View details"
          >
            <Eye size={14} />
          </button>
          <button
            type="button"
            onClick={() => openEditModal(row)}
            className="grid size-8 place-items-center rounded-lg border border-line text-slate-500 hover:bg-slate-100 hover:text-brand-950"
            title="Edit user"
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            disabled={currentUser?.id === row.id}
            className="grid size-8 place-items-center rounded-lg border border-line text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
            title={currentUser?.id === row.id ? "Cannot delete your own account" : "Delete user"}
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminDashboardLayout>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-950">Users Management</h1>
          <p className="mt-1 text-sm text-muted">
            View, create, update, and delete platform users via <code>/users</code>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCreateError(null);
            setCreateOpen(true);
          }}
          className="btn-primary inline-flex shrink-0 items-center gap-2"
        >
          <UserPlus size={16} />
          Create User
        </button>
      </div>

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <Info size={16} className="mt-0.5 shrink-0 text-amber-600" />
        <p className="text-xs text-amber-800">
          <strong>Backend DTO Note:</strong> <code>CreateUserDto</code> accepts name, email, and
          password (new users default to <code>STUDENT</code>), and <code>UpdateUserDto</code>{" "}
          accepts name, email, and phone. Role changes are not exposed by the backend API.
        </p>
      </div>

      {actionError && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-rose-600" />
          <p className="text-xs font-semibold text-rose-800">{actionError}</p>
        </div>
      )}

      <DataTable
        columns={columns}
        rows={paginatedUsers}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        error={error}
        onRetry={retry}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, email, or ID…"
        emptyTitle="No matching users"
        emptyDescription="No users matched your current search or role filter."
        filtersSlot={
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as AdminUserRoleFilter)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-bold text-brand-900 outline-none focus:border-violet-500"
            aria-label="Filter by role"
          >
            <option value="ALL">All Roles</option>
            <option value="STUDENT">Student</option>
            <option value="INSTRUCTOR">Instructor</option>
            <option value="ADMIN">Admin</option>
          </select>
        }
        sortSlot={
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as AdminUserSort)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-bold text-brand-900 outline-none focus:border-violet-500"
            aria-label="Sort users"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name (A–Z)</option>
          </select>
        }
        page={page}
        totalPages={totalPages}
        totalItems={totalFiltered}
        onPageChange={setPage}
      />

      {/* User Details Modal */}
      {detailUser && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-brand-950/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-brand-950">User Details</h2>
              <button
                type="button"
                onClick={() => setDetailUser(null)}
                className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>
            {detailLoading ? (
              <div className="flex items-center gap-2 py-6 text-xs text-slate-500">
                <Loader2 size={16} className="animate-spin" />
                Refreshing user record…
              </div>
            ) : (
              <dl className="space-y-3 text-xs">
                <div>
                  <dt className="font-bold text-slate-400">User ID</dt>
                  <dd className="mt-0.5 break-all font-mono text-brand-950">{detailUser.id}</dd>
                </div>
                <div>
                  <dt className="font-bold text-slate-400">Name</dt>
                  <dd className="mt-0.5 font-semibold text-brand-950">{detailUser.name}</dd>
                </div>
                <div>
                  <dt className="font-bold text-slate-400">Email</dt>
                  <dd className="mt-0.5 font-semibold text-brand-950">{detailUser.email}</dd>
                </div>
                <div>
                  <dt className="font-bold text-slate-400">Role</dt>
                  <dd className="mt-1">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${roleBadge(
                        detailUser.role,
                      )}`}
                    >
                      {detailUser.role}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="font-bold text-slate-400">Created At</dt>
                  <dd className="mt-0.5 text-slate-600">{formatUpdated(detailUser.createdAt)}</dd>
                </div>
              </dl>
            )}
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-brand-950/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCreateSubmit}
            className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-soft"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-brand-950">Create User</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>
            {createError && (
              <p className="mb-4 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {createError}
              </p>
            )}
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-500">Name</label>
                <input
                  type="text"
                  value={createForm.name}
                  onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  className={fieldClass}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-500">Email</label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  className={fieldClass}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-500">
                  Password (min 8 chars)
                </label>
                <input
                  type="password"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  className={fieldClass}
                  required
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="btn-secondary"
                disabled={creating}
              >
                Cancel
              </button>
              <button type="submit" disabled={creating} className="btn-primary">
                {creating ? "Creating…" : "Create User"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit User Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-brand-950/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleEditSubmit}
            className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-soft"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-brand-950">Edit User</h2>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>
            {editError && (
              <p className="mb-4 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {editError}
              </p>
            )}
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-500">Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className={fieldClass}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-500">Email</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className={fieldClass}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-500">
                  Phone (optional Egyptian mobile)
                </label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  placeholder="01XXXXXXXXX"
                  className={fieldClass}
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="btn-secondary"
                disabled={updating}
              >
                Cancel
              </button>
              <button type="submit" disabled={updating} className="btn-primary">
                {updating ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete user?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.name}" (${deleteTarget.email})?`
            : ""
        }
        confirmLabel="Delete User"
        tone="danger"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </AdminDashboardLayout>
  );
}
