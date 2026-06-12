import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL не задан. Добавьте его в .env");
}

const sql = neon(process.env.DATABASE_URL);

/** Drizzle-клиент над Neon (HTTP). Импортировать как `import { db } from "@/db"`. */
export const db = drizzle(sql, { schema });

export { schema };
