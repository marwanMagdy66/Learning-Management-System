import { useState, useEffect, useCallback, useMemo } from "react";
import { adminService, type AdminCreateUserPayload, type AdminUpdateUserPayload } from "@/services/adminService";
import { getErrorMessage } from "@/services/apiClient";
import type { BackendUser, UserRole } from "@/types";

export type AdminUserSort = "newest" | "oldest" | "name";
export type AdminUserRoleFilter = "ALL" | UserRole;

export function useAdminUsers(pageSize = 10) {
  const [users, setUsers] = useState<BackendUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<AdminUserRoleFilter>("ALL");
  const [sort, setSort] = useState<AdminUserSort>("newest");
  const [page, setPage] = useState(1);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await adminService.getUsers();
      setUsers(data);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to load users."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = users.filter((user) => {
      const matchesRole = roleFilter === "ALL" || user.role === roleFilter;
      const matchesSearch =
        !q ||
        user.name.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        user.id.toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sort === "oldest" ? timeA - timeB : timeB - timeA;
    });
  }, [users, search, roleFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, safePage, pageSize]);

  const createUser = useCallback(async (payload: AdminCreateUserPayload) => {
    const created = await adminService.createUser(payload);
    setUsers((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateUser = useCallback(async (id: string, payload: AdminUpdateUserPayload) => {
    const updated = await adminService.updateUser(id, payload);
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updated } : u)));
    return updated;
  }, []);

  const deleteUser = useCallback(async (id: string) => {
    await adminService.deleteUser(id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
  }, []);

  const roleCounts = useMemo(
    () => ({
      total: users.length,
      students: users.filter((u) => u.role === "STUDENT").length,
      instructors: users.filter((u) => u.role === "INSTRUCTOR").length,
      admins: users.filter((u) => u.role === "ADMIN").length,
    }),
    [users],
  );

  return {
    users,
    paginatedUsers,
    totalFiltered: filteredUsers.length,
    roleCounts,
    isLoading,
    error,
    retry: fetchUsers,
    search,
    setSearch: (val: string) => {
      setSearch(val);
      setPage(1);
    },
    roleFilter,
    setRoleFilter: (val: AdminUserRoleFilter) => {
      setRoleFilter(val);
      setPage(1);
    },
    sort,
    setSort,
    page: safePage,
    setPage,
    totalPages,
    createUser,
    updateUser,
    deleteUser,
  };
}
