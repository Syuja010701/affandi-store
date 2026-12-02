-- CreateTable
CREATE TABLE "PengaturanToko" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "namaToko" TEXT NOT NULL,
    "alamat" TEXT,
    "telepon" TEXT,
    "logo" TEXT,
    "catatanStruk" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PengaturanToko_pkey" PRIMARY KEY ("id")
);

