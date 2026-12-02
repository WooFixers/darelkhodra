import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "./lib/auth";

const intlMiddleware = createMiddleware(routing);

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/wfx-dash")) {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value ?? "";
    const isAuthed = await verifyAdminToken(token);

    if (pathname === "/wfx-dash/login") {
      if (isAuthed) {
        return NextResponse.redirect(
          new URL("/wfx-dash/categories", request.url)
        );
      }
      return NextResponse.next();
    }

    if (!isAuthed) {
      return NextResponse.redirect(new URL("/wfx-dash/login", request.url));
    }

    return NextResponse.next();
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/wfx-dash/:path*", "/((?!api|_next|_vercel|.*\\..*).*)"],
};
