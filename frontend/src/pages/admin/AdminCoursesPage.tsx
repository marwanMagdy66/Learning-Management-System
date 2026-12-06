import { useState } from "react";
import { Link } from "react-router";
import { AlertCircle, ExternalLink, Info, Pencil, Trash2 } from "lucide-react";
import { AdminDashboardLayout } from "@/components/dashboard/AdminDashboardLayout";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { ConfirmDialog } from "@/components/instructor/ConfirmDialog";
import {
  formatCoursePrice,
  formatUpdated,
  statusClass,
  statusLabel,
} from "@/components/instructor/courseDisplay";
import { useAdminCourses, type AdminCourseSort } from "@/hooks/useAdminCourses";
import { getErrorMessage } from "@/services/apiClient";
import type { BackendCourse } from "@/types";

export function AdminCoursesPage() {
  const {
    paginatedCourses,
    totalFiltered,
    isLoading,
    error,
    retry,
    search,
    setSearch,
    sort,
    setSort,
    page,
    setPage,
    totalPages,
    deleteCourse,
  } = useAdminCourses(10);

  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BackendCourse | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError(null);
    try {
      await deleteCourse(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err: unknown) {
      setActionError(getErrorMessage(err, "Failed to delete course."));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns: DataTableColumn<BackendCourse>[] = [
    {
      key: "title",
      header: "Course",
      render: (row) => (
        <div className="max-w-xs">
          <p className="truncate font-extrabold text-brand-950">{row.title}</p>
          {row.description && (
            <p className="mt-0.5 truncate text-[11px] text-muted">{row.description}</p>
          )}
        </div>
      ),
    },
    {
      key: "instructor",
      header: "Instructor",
      render: (row) => (
        <span className="font-mono text-[11px] text-slate-600">
          {row.instructor?.name ?? row.instructorId.slice(0, 8) + "…"}
        </span>
      ),
    },
    {
      key: "price",
      header: "Price",
      render: (row) => (
        <span className="font-extrabold text-brand-950">{formatCoursePrice(row.price)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusClass(
            row.status,
          )}`}
        >
          {statusLabel(row.status)}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Created",
      render: (row) => <span className="text-slate-500">{formatUpdated(row.createdAt)}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Link
            to={`/courses/${row.id}`}
            className="grid size-8 place-items-center rounded-lg border border-line text-slate-500 hover:bg-slate-100 hover:text-brand-950"
            title="View public course"
          >
            <ExternalLink size={14} />
          </Link>
          <Link
            to={`/instructor/courses/${row.id}/edit`}
            state={{ course: row }}
            className="grid size-8 place-items-center rounded-lg border border-line text-slate-500 hover:bg-slate-100 hover:text-brand-950"
            title="Edit course"
          >
            <Pencil size={14} />
          </Link>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="grid size-8 place-items-center rounded-lg border border-line text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            title="Delete course"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminDashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-brand-950">Courses Management</h1>
        <p className="mt-1 text-sm text-muted">
          Inspect, edit, and remove published courses across the platform.
        </p>
      </div>

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <Info size={16} className="mt-0.5 shrink-0 text-amber-600" />
        <p className="text-xs text-amber-800">
          <strong>Backend Note:</strong> <code>GET /courses</code> returns{" "}
          <strong>published</strong> courses only and does not include category metadata. Draft or
          archived courses are not listed by the backend.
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
        rows={paginatedCourses}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        error={error}
        onRetry={retry}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by course title or instructor ID…"
        emptyTitle="No published courses found"
        emptyDescription="No published courses matched your search."
        sortSlot={
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as AdminCourseSort)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-bold text-brand-900 outline-none focus:border-violet-500"
            aria-label="Sort courses"
          >
            <option value="newest">Newest first</option>
            <option value="title">Title (A–Z)</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        }
        page={page}
        totalPages={totalPages}
        totalItems={totalFiltered}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete course?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Course"
        tone="danger"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </AdminDashboardLayout>
  );
}
