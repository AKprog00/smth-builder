"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requirePermission } from "@/lib/auth-guards";
import { STANDARD_PASSWORD } from "@/lib/constants";
import { db } from "@/db";
import { users } from "@/db/schema";

export type AdminUserResult = { ok?: true; error?: string };

const updateRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["admin", "editor", "viewer"]),
});

/** Смена роли пользователя. Только для админа (ТЗ §3 — проверка на сервере). */
export async function updateUserRole(formData: FormData) {
  await requirePermission("users:manage");

  const parsed = updateRoleSchema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
  });
  if (!parsed.success) return;

  await db
    .update(users)
    .set({ role: parsed.data.role, updatedAt: new Date() })
    .where(eq(users.id, parsed.data.userId));

  revalidatePath("/dashboard/users");
}

const renameSchema = z.object({
  userId: z.string().uuid(),
  name: z.string().trim().min(1, "Укажите имя").max(120),
});

/** Изменение имени пользователя (админ). */
export async function updateUserName(formData: FormData): Promise<AdminUserResult> {
  await requirePermission("users:manage");

  const parsed = renameSchema.safeParse({
    userId: formData.get("userId"),
    name: formData.get("name"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте имя." };
  }

  await db
    .update(users)
    .set({ name: parsed.data.name, updatedAt: new Date() })
    .where(eq(users.id, parsed.data.userId));

  revalidatePath("/dashboard/users");
  return { ok: true };
}

/**
 * Сброс пароля на стандартный (Aa123456) + требование сменить его при входе.
 * Только для админа.
 */
export async function resetUserPassword(formData: FormData): Promise<AdminUserResult> {
  const me = await requirePermission("users:manage");
  const userId = z.string().uuid().safeParse(formData.get("userId"));
  if (!userId.success) return { error: "Некорректный пользователь." };

  if (userId.data === me.id) {
    return { error: "Себе сбрасывать пароль здесь нельзя — используйте профиль." };
  }

  await db
    .update(users)
    .set({
      passwordHash: await bcrypt.hash(STANDARD_PASSWORD, 10),
      mustChangePassword: true,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId.data));

  revalidatePath("/dashboard/users");
  return { ok: true };
}

/** Удаление пользователя (админ). Себя удалить через этот раздел нельзя. */
export async function deleteUser(formData: FormData): Promise<AdminUserResult> {
  const me = await requirePermission("users:manage");
  const userId = z.string().uuid().safeParse(formData.get("userId"));
  if (!userId.success) return { error: "Некорректный пользователь." };

  if (userId.data === me.id) {
    return { error: "Нельзя удалить свой аккаунт здесь — используйте профиль." };
  }

  await db.delete(users).where(eq(users.id, userId.data));

  revalidatePath("/dashboard/users");
  return { ok: true };
}
