import type { NextAuthConfig } from "next-auth";

/**
 * Edge-безопасная часть конфигурации Auth.js (без адаптера БД и bcrypt).
 * Используется в middleware для защиты маршрутов.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  // Провайдеры добавляются в auth.ts (Credentials требует Node-рантайма).
  providers: [],
  callbacks: {
    /**
     * Переносим id и роль из JWT в сессию (edge-safe, без БД), чтобы middleware
     * видел роль в `req.auth.user.role`. Защита маршрутов — в src/middleware.ts.
     */
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.mustChangePassword = token.mustChangePassword ?? false;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
