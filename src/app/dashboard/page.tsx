import { getCurrentUser } from "@/lib/auth-guards";
import { can } from "@/lib/rbac";

export default async function DashboardPage() {
  const user = (await getCurrentUser())!;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Дашборд</h1>
        <p className="text-muted-foreground">
          Добро пожаловать, {user.name ?? user.email}.
        </p>
      </div>

      <div className="rounded-lg border border-border p-4">
        <h2 className="mb-2 font-medium">Ваши права</h2>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li>Правка содержимого блоков: {can(user.role, "content:edit") ? "да" : "нет"}</li>
          <li>Смена схематики: {can(user.role, "schema:manage") ? "да" : "нет"}</li>
          <li>Смена дизайна: {can(user.role, "design:manage") ? "да" : "нет"}</li>
          <li>Управление пользователями: {can(user.role, "users:manage") ? "да" : "нет"}</li>
          <li>Публикация: {can(user.role, "site:publish") ? "да" : "нет"}</li>
        </ul>
      </div>

      <p className="text-sm text-muted-foreground">
        Управление сайтами и редактор блоков появятся на следующих этапах.
      </p>
    </div>
  );
}
