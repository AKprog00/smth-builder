import { asc } from "drizzle-orm";

import { requirePermission } from "@/lib/auth-guards";
import { db } from "@/db";
import { users } from "@/db/schema";
import { UserRow } from "@/components/admin/user-row";

export default async function UsersPage() {
  // Двойная защита: middleware + серверная проверка права.
  const me = await requirePermission("users:manage");
  const all = await db.query.users.findMany({ orderBy: asc(users.createdAt) });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Пользователи</h1>
        <p className="text-muted-foreground">
          Имя, роль, сброс пароля и удаление участников.
        </p>
      </div>

      <div className="divide-y divide-border rounded-lg border border-border">
        {all.map((u) => (
          <UserRow
            key={u.id}
            id={u.id}
            email={u.email}
            initialName={u.name ?? ""}
            initialRole={u.role}
            isSelf={u.id === me.id}
          />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Свою роль, сброс пароля и удаление можно делать только из своего профиля.
      </p>
    </div>
  );
}
