// middleware.ts (root folder)
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

// API yang boleh diakses tanpa login.
function isPublicApi(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/api/auth")) return true; // NextAuth (login dashboard)
  if (pathname === "/api/mobile/login") return true; // login aplikasi kasir
  // Identitas toko (nama, logo) dibaca sebelum login; mengubahnya tetap wajib login.
  if (pathname === "/api/pengaturan-toko" && req.method === "GET") return true;
  return false;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api")) {
    if (isPublicApi(req)) return NextResponse.next();
    // getToken membaca cookie sesi dashboard, atau header
    // "Authorization: Bearer <token>" dari aplikasi kasir.
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.next();
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const isAuth = !!token;
  const isAuthPage = pathname.startsWith("/login");

  if (isAuthPage) {
    if (isAuth) return NextResponse.redirect(new URL("/", req.url));
    return NextResponse.next();
  }

  if (!isAuth) return NextResponse.redirect(new URL("/login", req.url));

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};
