import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { auth } from "./lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Public routes
  if (pathname === "/shop") {
    return NextResponse.next();
  }

  // Protected routes
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  // Not logged in
  if (!session?.user) {
    const loginUrl = new URL("/login", request.url);

    loginUrl.searchParams.set("callbackUrl", pathname + search);

    return NextResponse.redirect(loginUrl);
  }

  // Inactive account
  // if (session.user.status === "inactive") {
  //   return NextResponse.redirect(
  //     new URL("/account-inactive", request.url),
  //   );
  // }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/shop/:path+", "/profile/:path*"],
};
