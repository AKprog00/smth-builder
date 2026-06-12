"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requirePermission } from "@/lib/auth-guards";
import { db } from "@/db";
import { users } from "@/db/schema";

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
