import { asc } from "drizzle-orm";

import { updateUserRole } from "@/lib/actions/users";
import { requirePermission } from "@/lib/auth-guards";
import { ROLE_LABELS } from "@/lib/rbac";
import { db } from "@/db";
import { users, type UserRole } from "@/db/schema";
import { Button } from "@/components/ui/button";

const ROLES: UserRole[] = ["admin", "editor", "viewer"];

export default async function UsersPage() {
  // Двойная защита: middleware + серверная проверка права.
  const me = await requirePermission("users:manage");
  const all = await db.query.users.findMany({ orderBy: asc(users.createdAt) });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Пользователи</h1>
        <p className="text-muted-foreground">Назначайте роли участникам.</p>
      </div>

      <div className="divide-y divide-border rounded-lg border border-border">
        {all.map((u) => (
          <div
            key={u.id}
            className="flex items-center justify-between gap-4 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{u.name ?? "—"}</p>
              <p className="truncate text-sm text-muted-foreground">{u.email}</p>
            </div>
            <form action={updateUserRole} className="flex items-center gap-2">
              <input type="hidden" name="userId" value={u.id} />
              <select
                name="role"
                defaultValue={u.role}
                disabled={u.id === me.id}
                className="h-8 rounded-md border border-border bg-background px-2 text-sm disabled:opacity-50"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
              <Button type="submit" size="sm" variant="outline" disabled={u.id === me.id}>
                Сохранить
              </Button>
            </form>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Свою роль изменить нельзя — попросите другого админа.
      </p>
    </div>
  );
}
