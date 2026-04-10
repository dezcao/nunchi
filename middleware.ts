import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { decodeSessionToken, getTokenFromCookieHeader } from "@/lib/auth"

const PUBLIC_PATHS = ["/login", "/api/auth/login", "/api/auth/logout"]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (PUBLIC_PATHS.some((p) => pathname === p)) {
    return NextResponse.next()
  }

  const secret = process.env.AUTH_SECRET
  if (!secret) {
    return new NextResponse("Server misconfiguration: AUTH_SECRET missing", { status: 500 })
  }

  const token = getTokenFromCookieHeader(request.headers.get("cookie"))
  const user = token ? await decodeSessionToken(token, secret) : null

  if (!user) {
    const loginUrl = new URL("/login", request.url)
    const next = pathname
    if (next !== "/") loginUrl.searchParams.set("next", next)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
