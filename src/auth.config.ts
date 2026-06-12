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
     * Защита маршрутов на уровне middleware (ТЗ §3 — проверка не только на UI).
     * Возвращает true — доступ разрешён; false/Response — редирект на /login.
     */
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = nextUrl;

      const isProtected =
        pathname.startsWith("/dashboard") || pathname.startsWith("/editor");
      const isAdminArea = pathname.startsWith("/dashboard/users");

      if (isProtected) {
        if (!isLoggedIn) return false; // → редирект на signIn
        const role = auth!.user.role;
        // Раздел управления пользователями — только админ.
        if (isAdminArea && role !== "admin") {
          return Response.redirect(new URL("/dashboard", nextUrl));
        }
        // Редактор блоков — только тем, кто правит контент (не viewer).
        if (pathname.startsWith("/editor") && role === "viewer") {
          return Response.redirect(new URL("/dashboard", nextUrl));
        }
        return true;
      }

      // Уже вошедшего пользователя уводим со страниц login/register в дашборд.
      if ((pathname === "/login" || pathname === "/register") && isLoggedIn) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      return true;
    },
    /**
     * Переносим id и роль из JWT в сессию. Должно жить здесь (edge-safe, без БД),
     * чтобы middleware видел роль в `auth.user.role` для защиты маршрутов.
     */
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
