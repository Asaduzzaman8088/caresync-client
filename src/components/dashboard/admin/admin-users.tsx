"use client";

import { useState } from "react";
import useSWR, { mutate as globalMutate } from "swr";
import {
  AlertTriangle,
  Loader2,
  RefreshCw,
  Search,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { apiPatch, buildQuery } from "@/lib/api";
import { fetcher, useDebouncedValue } from "@/lib/hooks";
import { extractErrorMessage, formatDate, roleLabel } from "@/lib/utils";
import type { Role, User, UserListResult } from "@/types";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, Input, Label, Select } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

interface StatusTarget {
  user: User;
  nextActive: boolean;
}

export function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);

  const [target, setTarget] = useState<StatusTarget | null>(null);
  const [roleTarget, setRoleTarget] = useState<User | null>(null);
  const [nextRole, setNextRole] = useState<Role>("User");
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const { data, error: loadError, isLoading, mutate } = useSWR<UserListResult>(
    `/admin/users${buildQuery({
      page,
      pageSize: 10,
      search: debouncedSearch || undefined,
      role: roleFilter || undefined,
      status: statusFilter || undefined,
    })}`,
    fetcher,
  );
  const users = data?.users ?? [];

  function openStatusDialog(user: User) {
    setTarget({ user, nextActive: !user.isActive });
    setError("");
  }

  async function handleUpdateStatus() {
    if (!target) return;
    setUpdating(true);
    setError("");
    try {
      await apiPatch(`/admin/users/${target.user.id}/status`, {
        isActive: target.nextActive,
      });
      toast.success(
        target.nextActive
          ? `${target.user.name}'s account was reactivated.`
          : `${target.user.name}'s account was suspended and active sessions were revoked.`,
      );
      setTarget(null);
      await globalMutate(
        (key) => typeof key === "string" && key.startsWith("/admin/users"),
        undefined,
        { revalidate: true },
      );
    } catch (err) {
      const message = extractErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setUpdating(false);
    }
  }

  async function handleUpdateRole() {
    if (!roleTarget) return;
    setUpdating(true);
    setError("");
    try {
      await apiPatch(`/admin/users/${roleTarget.id}/role`, { role: nextRole });
      toast.success(`${roleTarget.name}'s role was updated.`);
      setRoleTarget(null);
      await globalMutate((key) => typeof key === "string" && (key.startsWith("/admin/") || key.startsWith("/doctors")), undefined, { revalidate: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">Users</h1>
          <p className="mt-1 text-sm text-slate-600">
            Search and manage patient, doctor, and administrator accounts. Suspending an account
            signs the user out and blocks future logins.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => mutate()}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-3 rounded-2xl border border-navy-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5 lg:col-span-2">
          <Label htmlFor="admin-user-search">Search</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="admin-user-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Name, email, or phone"
              className="pl-9"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="admin-user-role">Role</Label>
          <Select
            id="admin-user-role"
            value={roleFilter}
            onChange={(event) => {
              setRoleFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All roles</option>
            <option value="User">Patient</option>
            <option value="Operator">Doctor</option>
            <option value="Admin">Admin</option>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="admin-user-status">Account status</Label>
          <Select
            id="admin-user-status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Suspended</option>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-20 w-full" />
          ))}
        </div>
      ) : loadError ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load users"
          description={extractErrorMessage(loadError)}
          action={
            <Button variant="brand" onClick={() => mutate()}>
              Try again
            </Button>
          }
        />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users match these filters"
          description="Try a different search term, role, or account status."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setRoleFilter("");
                setStatusFilter("");
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <Card>
            <CardContent className="divide-y divide-navy-100 p-0">
              {users.map((user) => {
                const isSelf = currentUser?.id === user.id;
                const roleVariant =
                  user.role === "Admin" ? "purple" : user.role === "Operator" ? "brand" : "mint";
                return (
                  <div
                    key={user.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={user.name} image={user.image} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-bold text-navy-900">{user.name}</p>
                          {isSelf && <Badge variant="outline">You</Badge>}
                          <Badge variant={roleVariant}>{roleLabel(user.role)}</Badge>
                          <Badge variant={user.isActive ? "mint" : "danger"}>
                            {user.isActive ? "Active" : "Suspended"}
                          </Badge>
                        </div>
                        <p className="mt-1 truncate text-xs text-slate-600">{user.email}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {user.phone ? `${user.phone} · ` : ""}Joined {formatDate(user.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" disabled={isSelf} onClick={() => { setRoleTarget(user); setNextRole(user.role); setError(""); }}>
                      Change role
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className={
                        user.isActive
                          ? "text-red-600 hover:border-red-200 hover:bg-red-50"
                          : "text-mint-700 hover:border-mint-200 hover:bg-mint-50"
                      }
                      onClick={() => openStatusDialog(user)}
                      disabled={isSelf}
                      title={isSelf ? "You cannot suspend your own account" : undefined}
                    >
                      {user.isActive ? (
                        <UserX className="h-4 w-4" />
                      ) : (
                        <UserCheck className="h-4 w-4" />
                      )}
                      {user.isActive ? "Suspend" : "Reactivate"}
                    </Button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
          {data && <Pagination pagination={data.pagination} onPageChange={setPage} />}
        </>
      )}

      <Dialog
        open={Boolean(target)}
        onOpenChange={(open) => {
          if (!open && !updating) setTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {target?.nextActive ? "Reactivate this account?" : "Suspend this account?"}
            </DialogTitle>
            <DialogDescription>
              {target
                ? `${target.user.name} · ${target.user.email} · ${roleLabel(target.user.role)}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-relaxed text-slate-600">
            {target?.nextActive
              ? "The user will be able to sign in again and use CareSync according to their role."
              : "The user will be signed out immediately, active refresh tokens are revoked, and future logins will be rejected. Existing appointments and records are preserved."}
          </p>
          <FieldError>{error}</FieldError>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTarget(null)} disabled={updating}>
              Cancel
            </Button>
            <Button
              variant={target?.nextActive ? "brand" : "danger"}
              onClick={handleUpdateStatus}
              disabled={updating}
            >
              {updating && <Loader2 className="h-4 w-4 animate-spin" />}
              {updating
                ? "Updating..."
                : target?.nextActive
                  ? "Reactivate account"
                  : "Suspend account"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(roleTarget)} onOpenChange={(open) => { if (!open && !updating) setRoleTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change account role</DialogTitle>
            <DialogDescription>{roleTarget?.name} · {roleTarget?.email}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="new-user-role">Role</Label>
            <Select id="new-user-role" value={nextRole} onChange={(event) => setNextRole(event.target.value as Role)}>
              <option value="User">Patient</option>
              <option value="Operator">Specialist</option>
              <option value="Admin">Administrator</option>
            </Select>
            <p className="text-xs text-slate-500">Specialists must complete credential verification before accepting bookings. Existing sessions will be revoked.</p>
          </div>
          <FieldError>{error}</FieldError>
          <DialogFooter>
            <Button variant="outline" disabled={updating} onClick={() => setRoleTarget(null)}>Cancel</Button>
            <Button variant="brand" disabled={updating || nextRole === roleTarget?.role} onClick={handleUpdateRole}>{updating ? "Saving..." : "Save role"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
