import Link from "next/link";

import { logout } from "@/lib/actions/auth";
import { ROLE_LABELS } from "@/lib/rbac";
import type { UserRole } from "@/db/schema";
import { Button } from "@/components/ui/button";

/** Общая шапка приложения (дашборд + профиль) — единый стиль. */
export function AppHeader({
  email,
  role,
}: {
  email: string | null | undefined;
  role: UserRole;
}) {
  const isAdmin = role === "admin";

  return (
    <header className="flex items-center justify-between border-b border-border px-6 py-3">
      <nav className="flex items-center gap-6">
        <Link href="/dashboard" className="font-semibold">
          smth<span className="text-primary">.</span>
        </Link>
        <Link
          href="/dashboard"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Сайты
        </Link>
        {isAdmin && (
          <Link
            href="/dashboard/users"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Пользователи
          </Link>
        )}
        <Link
          href="/profile"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Профиль
        </Link>
      </nav>
      <div className="flex items-center gap-3 text-sm">
        <Link href="/profile" className="text-muted-foreground hover:text-foreground">
          {email}
        </Link>
        <span className="rounded-md bg-secondary px-2 py-0.5 text-secondary-foreground">
          {ROLE_LABELS[role]}
        </span>
        <form action={logout}>
          <Button type="submit" variant="outline" size="sm">
            Выйти
          </Button>
        </form>
      </div>
    </header>
  );
}
