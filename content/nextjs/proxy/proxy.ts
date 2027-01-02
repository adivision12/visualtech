// proxy.ts, beside the folder app
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const to = (path: string) => new URL(path, request.url);

  if (pathname.startsWith("/account")) {
    if (!request.cookies.has("session")) {
      return NextResponse.redirect(to("/login"));
    }
  }
  if (pathname === "/shoes" && request.cookies.has("beta")) {
    return NextResponse.rewrite(to("/shoes/new"));
  }
  const response = NextResponse.next();
  response.headers.set("X-Frame-Options", "DENY");
  return response;
}

export const config = {
  matcher: ["/shoes", "/account/:path*"],
};
