export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/authOptions";
import { getPengaturanToko, MAX_LOGO_LENGTH } from "@/lib/pengaturanToko";

// Publik: dipakai dashboard dan aplikasi kasir (header struk, logo).
export async function GET() {
  const data = await getPengaturanToko();
  return NextResponse.json(data);
}

// Hanya admin yang login yang boleh mengubah identitas toko.
export async function PUT(req: NextRequest) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const session = await getServerSession(authOptions as any);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const namaToko = String(body.namaToko ?? "").trim();
  if (!namaToko) {
    return NextResponse.json(
      { error: "Nama toko wajib diisi" },
      { status: 400 }
    );
  }

  const logo: string | null = body.logo || null;
  if (logo && !/^data:image\/(png|jpe?g);base64,/.test(logo)) {
    return NextResponse.json(
      { error: "Logo harus berupa gambar PNG atau JPG" },
      { status: 400 }
    );
  }
  if (logo && logo.length > MAX_LOGO_LENGTH) {
    return NextResponse.json(
      { error: "Ukuran logo terlalu besar (maks. ~300 KB)" },
      { status: 400 }
    );
  }

  const data = {
    namaToko,
    alamat: body.alamat?.trim() || null,
    telepon: body.telepon?.trim() || null,
    logo,
    catatanStruk: body.catatanStruk?.trim() || null,
  };

  const saved = await prisma.pengaturanToko.upsert({
    where: { id: 1 },
    update: data,
    create: { id: 1, ...data },
  });
  return NextResponse.json(saved);
}
