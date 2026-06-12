import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { can, type Permission } from "@/lib/rbac";

/** Текущий пользователь сессии (или null). Для серверных компонентов/действий. */
export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}

/** Требует вход. Иначе — редирект на /login. Возвращает пользователя. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/**
 * Требует наличие права (ТЗ §3 — проверка на сервере, не только на UI).
 * Нет входа → /login; не хватает права → ошибка (для API) / редирект (для страниц).
 */
export async function requirePermission(permission: Permission) {
  const user = await requireUser();
  if (!can(user.role, permission)) {
    throw new Error(`Недостаточно прав: требуется «${permission}»`);
  }
  return user;
}

/** Булева проверка права текущего пользователя (без выбрасывания). */
export async function currentUserCan(permission: Permission) {
  const user = await getCurrentUser();
  return can(user?.role, permission);
}
