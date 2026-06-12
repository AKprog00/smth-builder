import "dotenv/config";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

import { db } from "./index";
import { users } from "./schema";

/**
 * Сидер: создаёт (или повышает до админа) учётную запись администратора.
 * Запуск: `npm run db:seed`. Переопределить можно через env:
 *   SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, SEED_ADMIN_NAME
 */
async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? "admin@smth.local").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? "admin12345";
  const name = process.env.SEED_ADMIN_NAME ?? "Администратор";

  const passwordHash = await bcrypt.hash(password, 10);
  const existing = await db.query.users.findFirst({ where: eq(users.email, email) });

  if (existing) {
    await db
      .update(users)
      .set({ role: "admin", passwordHash, name, updatedAt: new Date() })
      .where(eq(users.id, existing.id));
    console.log(`✓ Обновлён админ: ${email}`);
  } else {
    await db.insert(users).values({ email, name, passwordHash, role: "admin" });
    console.log(`✓ Создан админ: ${email}`);
  }
  console.log(`  Пароль: ${password}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Ошибка сидера:", err);
    process.exit(1);
  });
