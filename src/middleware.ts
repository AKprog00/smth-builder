import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import { authConfig } from "@/auth.config";

// Используем ТОЛЬКО edge-безопасную часть конфигурации (без БД и bcrypt).
const { auth } = NextAuth(authConfig);

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000";

/** Вычленяет поддомен из host (мультитенантность, ТЗ §9). */
function getSubdomain(host: string | null): string | null {
  if (!host) return null;
  const hostname = host.split(":")[0];
  const root = ROOT_DOMAIN.split(":")[0];
  if (hostname === root || hostname === `www.${root}`) return null;
  if (hostname.endsWith(`.${root}`)) {
    return hostname.slice(0, -(root.length + 1));
  }
  return null;
}

export default auth((req) => {
  const { nextUrl } = req;

  // 1) Запрос на поддомен → отдаём опубликованную страницу через /s/<subdomain>.
  const sub = getSubdomain(req.headers.get("host"));
  if (sub) {
    const url = nextUrl.clone();
    url.pathname = `/s/${sub}${nextUrl.pathname === "/" ? "" : nextUrl.pathname}`;
    return NextResponse.rewrite(url);
  }

  // 2) Защита маршрутов на основном домене (ТЗ §3).
  const user = req.auth?.user;
  const isLoggedIn = !!user;
  const { pathname } = nextUrl;
  const isProtected =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/editor") ||
    pathname.startsWith("/preview") ||
    pathname.startsWith("/profile");

  if (isProtected && !isLoggedIn) {
    const url = new URL("/login", nextUrl.origin);
    url.searchParams.set("callbackUrl", nextUrl.href);
    return NextResponse.redirect(url);
  }

  // Принудительная смена пароля: пока флаг стоит, пускаем только на /profile.
  if (isLoggedIn && user!.mustChangePassword && pathname !== "/profile") {
    return NextResponse.redirect(new URL("/profile", nextUrl));
  }

  if (isProtected && isLoggedIn) {
    const role = user!.role;
    if (pathname.startsWith("/dashboard/users") && role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }
    if (pathname.startsWith("/editor") && role === "viewer") {
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }
  }
  if ((pathname === "/login" || pathname === "/register") && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)"],
};
