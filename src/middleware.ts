import NextAuth from "next-auth";

import { authConfig } from "@/auth.config";

// Middleware использует только edge-безопасную часть конфигурации (без БД).
export default NextAuth(authConfig).auth;

export const config = {
  // Защищаем всё, кроме статики, изображений и api-маршрутов Auth.js.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)"],
};
