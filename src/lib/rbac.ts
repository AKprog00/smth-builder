import type { UserRole } from "@/db/schema";

/**
 * Единая модель прав (RBAC), ТЗ §3.
 * Используется и на UI (скрытие элементов), и на сервере (защита API/действий).
 * Никогда не полагаемся только на скрытие кнопок — проверяем `can()` на сервере.
 */
export type Permission =
  | "content:edit" // правка содержимого блоков (текст/картинки/ссылки)
  | "schema:manage" // смена схематики сайта (структура, набор/порядок блоков)
  | "design:manage" // смена дизайна: темы, стилистика, глобальные стили
  | "users:manage" // управление пользователями и их ролями
  | "site:publish" // публикация и снятие с публикации
  | "site:preview"; // просмотр предпросмотра «как посетитель»

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  admin: [
    "content:edit",
    "schema:manage",
    "design:manage",
    "users:manage",
    "site:publish",
    "site:preview",
  ],
  editor: ["content:edit", "site:preview"],
  viewer: ["site:preview"],
};

/** Есть ли у роли указанное право. */
export function can(role: UserRole | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/** Человекочитаемые названия ролей для UI. */
export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Админ",
  editor: "Редактор",
  viewer: "Предпросмотр",
};
