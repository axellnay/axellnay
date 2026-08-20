import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth";

// Optimistic, cookie-presence-only check for redirect UX. This is NOT the
// security boundary: every Server Action and data read re-verifies the
// session against the database via requireUser()/requireAdmin() in
// src/lib/dal.ts, per Next.js's own auth guidance (Proxy matchers are easy to
// get wrong, and Server Actions are independently reachable POST endpoints).
const publicRoutes = ["/login", "/signup"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = request.cookies.has(SESSION_COOKIE_NAME);
  const isPublicRoute = publicRoutes.includes(pathname);

  if (!hasSessionCookie && !isPublicRoute && pathname !== "/") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (hasSessionCookie && isPublicRoute) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
