import { NextResponse, type NextRequest } from "next/server";
import { rateLimiter, RATE_LIMIT_POLICIES, RateLimitPolicy } from "@/lib/security/rateLimiter";

// Public page routes that do not require authentication
const PUBLIC_PAGE_ROUTES = [
  "/login",
  "/company/register",
  "/forgot-password",
  "/reset-password",
  "/otp-verify",
  "/about",
  "/contact",
];

// Public API routes that do not require authentication
const PUBLIC_API_ROUTES = [
  "/api/auth/login",
  "/api/auth/forgot-password",
  "/api/auth/verify-otp",
  "/api/auth/reset-password",
  "/api/company/register",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Check if path is public
  const isPublicPage = PUBLIC_PAGE_ROUTES.some((route) => pathname === route || pathname.startsWith(route + "/"));
  const isPublicApi = PUBLIC_API_ROUTES.some((route) => pathname === route || pathname.startsWith(route + "/"));
  const isApiRoute = pathname.startsWith("/api/");

  // 2. Extract Auth Token from Cookies
  const authToken = request.cookies.get("auth_token")?.value;
  const isAuthenticated = Boolean(authToken && authToken.trim().length > 0);

  // 3. ENFORCE AUTHENTICATION: If not logged in, always open / redirect to login page
  if (!isAuthenticated) {
    if (!isPublicPage && !isPublicApi) {
      if (isApiRoute) {
        return NextResponse.json(
          {
            success: false,
            message: "Authentication required. Please log in to continue.",
            code: "UNAUTHORIZED",
          },
          { status: 401 }
        );
      }

      // Redirect all unauthenticated page requests directly to /login
      const loginUrl = new URL("/login", request.url);
      if (pathname !== "/") {
        loginUrl.searchParams.set("returnUrl", pathname);
      }
      return NextResponse.redirect(loginUrl);
    }
  } else {
    // If user is already logged in and attempts to access /login, redirect to /dashboard
    if (pathname === "/login") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // 4. RATE LIMITING & DDOS DEFENSE
  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientIp = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";
  const identifier = authToken ? `usr:${authToken.slice(0, 16)}` : `ip:${clientIp}`;

  let policy: RateLimitPolicy | null = null;

  if (pathname.startsWith("/api/parse-resume")) {
    policy = RATE_LIMIT_POLICIES.RESUME_PARSE;
  } else if (pathname.startsWith("/api/company/register") || pathname === "/company/register") {
    if (request.method === "POST") {
      policy = RATE_LIMIT_POLICIES.REGISTRATION;
    }
  } else if (pathname.startsWith("/api/transfers")) {
    policy = RATE_LIMIT_POLICIES.TRANSFERS;
  } else if (pathname.startsWith("/api/auth") || (pathname === "/login" && request.method === "POST")) {
    policy = RATE_LIMIT_POLICIES.AUTH;
  } else if (isApiRoute) {
    policy = RATE_LIMIT_POLICIES.STANDARD_API;
  }

  if (policy) {
    const result = rateLimiter.check(identifier, policy);
    const headers = rateLimiter.getHeaders(result);

    if (!result.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too Many Requests",
          message: "Rate limit exceeded. Please wait before attempting further operations.",
          retryAfterSeconds: result.resetSeconds,
        },
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            ...headers,
          },
        }
      );
    }
  }

  // 5. Inbound request passes security checks; attach enterprise security headers
  const response = NextResponse.next();

  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  return response;
}

export default proxy;

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - static image/font extensions
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|woff2|ttf|eot)$).*)",
  ],
};
