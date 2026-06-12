import Link from "next/link";

import { logout } from "@/lib/actions/auth";
import { requireUser } from "@/lib/auth-guards";
import { ROLE_LABELS } from "@/lib/rbac";
import { Button } from "@/components/ui/button";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const isAdmin = user.role === "admin";

  return (
    <div className="flex min-h-full flex-1 flex-col">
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
        </nav>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-muted-foreground">{user.email}</span>
          <span className="rounded-md bg-secondary px-2 py-0.5 text-secondary-foreground">
            {ROLE_LABELS[user.role]}
          </span>
          <form action={logout}>
            <Button type="submit" variant="outline" size="sm">
              Выйти
            </Button>
          </form>
        </div>
      </header>
      <main className="flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
