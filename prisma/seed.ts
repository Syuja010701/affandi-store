// Setup awal database client baru. Aman dijalankan berulang kali:
// tidak menghapus data apa pun.
//
//   ADMIN_USERNAME=admin ADMIN_PASSWORD=rahasia NAMA_TOKO="Toko Maju" npx prisma db seed
//
// - Membuat user admin bila tabel User masih kosong.
// - Membuat baris Pengaturan Toko bila belum ada.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const userCount = await prisma.user.count();
  if (userCount === 0) {
    const username = process.env.ADMIN_USERNAME || "admin";
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 8) {
      throw new Error(
        "Isi ADMIN_PASSWORD (minimal 8 karakter) untuk membuat user admin pertama."
      );
    }
    await prisma.user.create({
      data: {
        username,
        name: process.env.ADMIN_NAME || "Administrator",
        password: await bcrypt.hash(password, 12),
      },
    });
    console.log(`✅ User admin "${username}" dibuat`);
  } else {
    console.log(`ℹ️  Sudah ada ${userCount} user, admin tidak dibuat`);
  }

  const toko = await prisma.pengaturanToko.findUnique({ where: { id: 1 } });
  if (!toko) {
    await prisma.pengaturanToko.create({
      data: {
        id: 1,
        namaToko: process.env.NAMA_TOKO || "Toko Saya",
        catatanStruk: "TERIMA KASIH",
      },
    });
    console.log("✅ Pengaturan toko dibuat (ubah di menu Pengaturan Toko)");
  } else {
    console.log(`ℹ️  Pengaturan toko sudah ada: ${toko.namaToko}`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error("❌", e.message || e);
    await prisma.$disconnect();
    process.exit(1);
  });
