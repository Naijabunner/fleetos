import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE_NAME = "access_token";

const protectedRoutes = ["/dashboard"];
const publicRoutes = ["/login"];

/**
 * Optimistic auth check only: this confirms the cookie is present, not that
 * the JWT is valid (verifying the signature would require calling the
 * backend). Real authorization still happens via JwtAuthGuard on every
 * backend request -- this just avoids a flash of protected content /
 * pre-filters obviously-unauthenticated visitors.
 */
export default function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isProtectedRoute = protectedRoutes.some((route) => path.startsWith(route));
  const isPublicRoute = publicRoutes.includes(path);

  const hasSession = Boolean(req.cookies.get(AUTH_COOKIE_NAME)?.value);

  if (isProtectedRoute && !hasSession) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  if (isPublicRoute && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }

  return NextResponse.next();
}

// Widen this matcher as more protected/public routes are added.
export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
