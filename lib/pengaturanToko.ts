import prisma from "@/lib/prisma";

export type PengaturanToko = {
  namaToko: string;
  alamat: string | null;
  telepon: string | null;
  logo: string | null;
  catatanStruk: string | null;
};

// Nilai bawaan saat client belum mengisi Pengaturan Toko.
export const DEFAULT_PENGATURAN_TOKO: PengaturanToko = {
  namaToko: process.env.NAMA_TOKO_DEFAULT || "Toko Saya",
  alamat: null,
  telepon: null,
  logo: null,
  catatanStruk: "TERIMA KASIH",
};

// Ukuran maksimum logo (data URL base64), supaya struk & halaman tetap ringan.
export const MAX_LOGO_LENGTH = 400_000;

export async function getPengaturanToko(): Promise<PengaturanToko> {
  const row = await prisma.pengaturanToko.findUnique({ where: { id: 1 } });
  if (!row) return DEFAULT_PENGATURAN_TOKO;
  return {
    namaToko: row.namaToko,
    alamat: row.alamat,
    telepon: row.telepon,
    logo: row.logo,
    catatanStruk: row.catatanStruk,
  };
}
