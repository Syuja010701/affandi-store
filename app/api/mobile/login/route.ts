export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { encode } from "next-auth/jwt";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { getPengaturanToko } from "@/lib/pengaturanToko";

// Token aplikasi kasir berlaku 30 hari; setelah itu kasir login ulang.
const TOKEN_MAX_AGE = 30 * 24 * 60 * 60;

// Login aplikasi kasir. Token yang dikembalikan dikirim sebagai
// "Authorization: Bearer <token>" dan dibaca middleware dengan getToken().
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const username = String(body.username ?? "").trim();
  const password = String(body.password ?? "");

  if (!username || !password) {
    return NextResponse.json(
      { error: "Username dan password wajib diisi" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { username } });
  const valid = user ? await bcrypt.compare(password, user.password) : false;
  if (!user || !valid) {
    return NextResponse.json(
      { error: "Username atau password salah" },
      { status: 401 }
    );
  }

  const token = await encode({
    token: { sub: String(user.id), name: user.name, username: user.username },
    secret: process.env.NEXTAUTH_SECRET!,
    maxAge: TOKEN_MAX_AGE,
  });

  return NextResponse.json({
    token,
    user: { id: user.id, username: user.username, name: user.name },
    toko: await getPengaturanToko(),
  });
}
