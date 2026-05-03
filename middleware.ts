import { NextRequest, NextResponse } from "next/server";

// Routes that require a specific role. Order matters — more specific first.
const ROLE_ROUTES: Array<{ prefix: string; role: string; loginPath: string }> = [
  { prefix: "/admin",    role: "super_admin", loginPath: "/login/admin"   },
  { prefix: "/officer",  role: "officer",     loginPath: "/login/officer" },
  { prefix: "/dashboard",role: "user",        loginPath: "/login/citizen" },
  { prefix: "/register", role: "user",        loginPath: "/login/citizen" },
];

// Login pages — redirect to dashboard if already authenticated
const LOGIN_PATHS: Record<string, string> = {
  "/login/citizen": "/dashboard",
  "/login/officer": "/officer/dashboard",
  "/login/admin":   "/admin/dashboard",
};

interface JwtPayload {
  sub?: string;
  role?: string;
  exp?: number;
}

function decodeJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    // Replace URL-safe base64 chars, pad to multiple of 4
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    return JSON.parse(atob(padded)) as JwtPayload;
  } catch {
    return null;
  }
}

function isExpired(payload: JwtPayload): boolean {
  if (!payload.exp) return true;
  return Date.now() / 1000 > payload.exp;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const tokenCookie = request.cookies.get("nk_token")?.value;

  let payload: JwtPayload | null = null;
  let valid = false;

  if (tokenCookie) {
    payload = decodeJwt(tokenCookie);
    if (payload && !isExpired(payload)) {
      valid = true;
    }
  }

  // Expired token — clear cookies and let request proceed to login
  if (tokenCookie && !valid) {
    const res = NextResponse.redirect(new URL("/", request.url));
    res.cookies.delete("nk_token");
    res.cookies.delete("nk_role");
    res.cookies.delete("nk_name");
    return res;
  }

  // Already logged in — redirect away from login pages to the right dashboard
  for (const [loginPath, dashboard] of Object.entries(LOGIN_PATHS)) {
    if (pathname === loginPath || pathname.startsWith(loginPath + "/")) {
      if (valid && payload) {
        // Redirect to the dashboard that matches their actual role, not the one they tried to open
        const role = payload.role;
        const dest =
          role === "super_admin" ? "/admin/dashboard"
          : role === "officer"   ? "/officer/dashboard"
          : "/dashboard";
        return NextResponse.redirect(new URL(dest, request.url));
      }
    }
  }

  // Protect role-gated routes
  for (const route of ROLE_ROUTES) {
    if (pathname === route.prefix || pathname.startsWith(route.prefix + "/")) {
      if (!valid) {
        return NextResponse.redirect(new URL(route.loginPath, request.url));
      }
      if (payload?.role !== route.role) {
        // Wrong role — send back to landing
        return NextResponse.redirect(new URL("/", request.url));
      }
      break;
    }
  }

  return NextResponse.next();
}

export const config = {
  // Skip Next.js internals, static assets, and our own API routes
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
};
