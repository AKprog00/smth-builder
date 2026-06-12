"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { signOut } from "@/auth";
import { requireUser } from "@/lib/auth-guards";
import { STANDARD_PASSWORD } from "@/lib/constants";
import { db } from "@/db";
import { users } from "@/db/schema";

export type ActionResult = { ok?: true; error?: string };

const profileSchema = z.object({
  name: z.string().trim().min(1, "Укажите имя").max(120),
  // Абсолютный URL или относительный путь загруженного файла (/uploads/…).
  image: z
    .string()
    .trim()
    .max(2048)
    .refine((v) => v === "" || /^https?:\/\//.test(v) || v.startsWith("/"), {
      message: "Некорректный URL",
    }),
});

/** Обновление имени и аватарки (URL) текущего пользователя. */
export async function updateProfile(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const me = await requireUser();
  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    image: formData.get("image"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте поля." };
  }

  await db
    .update(users)
    .set({
      name: parsed.data.name,
      image: parsed.data.image || null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, me.id));

  revalidatePath("/profile");
  return { ok: true };
}

const passwordSchema = z.string().min(8, "Пароль не короче 8 символов").max(200);

/** Самостоятельная смена пароля: нужен текущий пароль. */
export async function changeOwnPassword(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const me = await requireUser();

  const current = String(formData.get("currentPassword") ?? "");
  const next = passwordSchema.safeParse(formData.get("newPassword"));
  if (!next.success) {
    return { error: next.error.issues[0]?.message ?? "Проверьте пароль." };
  }

  const user = await db.query.users.findFirst({ where: eq(users.id, me.id) });
  if (!user?.passwordHash) return { error: "Пользователь не найден." };

  const ok = await bcrypt.compare(current, user.passwordHash);
  if (!ok) return { error: "Текущий пароль неверный." };

  await db
    .update(users)
    .set({
      passwordHash: await bcrypt.hash(next.data, 10),
      mustChangePassword: false,
      updatedAt: new Date(),
    })
    .where(eq(users.id, me.id));

  return { ok: true };
}

/**
 * Завершение принудительной смены пароля (после сброса админом).
 * Текущий пароль не требуется (пользователь только что вошёл по временному),
 * но новый не должен совпадать со стандартным.
 */
export async function completeForcedPasswordChange(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const me = await requireUser();

  const next = passwordSchema.safeParse(formData.get("newPassword"));
  if (!next.success) {
    return { error: next.error.issues[0]?.message ?? "Проверьте пароль." };
  }
  if (next.data === STANDARD_PASSWORD) {
    return { error: "Нельзя оставить стандартный пароль — задайте свой." };
  }

  const user = await db.query.users.findFirst({ where: eq(users.id, me.id) });
  if (!user) return { error: "Пользователь не найден." };

  await db
    .update(users)
    .set({
      passwordHash: await bcrypt.hash(next.data, 10),
      mustChangePassword: false,
      updatedAt: new Date(),
    })
    .where(eq(users.id, me.id));

  return { ok: true };
}

/** Удаление собственного аккаунта с последующим выходом. */
export async function deleteOwnAccount() {
  const me = await requireUser();
  await db.delete(users).where(eq(users.id, me.id));
  await signOut({ redirectTo: "/login" });
}
