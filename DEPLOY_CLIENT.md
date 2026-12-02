# Kasira — Menyiapkan Client Baru

Kasira terdiri dari dua bagian dengan **kode yang sama untuk semua client**:

| Bagian | Repo | Per client |
| --- | --- | --- |
| Dashboard admin + API | `affandi-store` (kasira-admin) | 1 situs Netlify + 1 database |
| Aplikasi kasir Android | `KasirAffandi` (kasira-mobile) | APK yang sama untuk semua client |

Setiap client punya **deploy dan database sendiri**, sehingga data antar-toko tidak pernah tercampur.
Nama toko, alamat, telepon, logo, dan catatan struk **tidak ditulis di kode**. Semuanya diatur dari menu **Pengaturan Toko**.

## 1. Buat database

1. Buka <https://console.prisma.io>, lalu buat project baru, misalnya `kasira-tokomaju`.
2. Buat **Prisma Postgres**, lalu salin `DATABASE_URL`.

(Bisa juga memakai PostgreSQL lain. Isi `DATABASE_URL` dengan connection string-nya.)

## 2. Buat situs Netlify

1. Di Netlify, pilih **Add new site → Import from Git**, lalu pilih repo ini (branch `main`).
2. Isi nama situs, misalnya `tokomaju-kasira`, sehingga alamatnya `https://tokomaju-kasira.netlify.app`.
3. Di **Site configuration → Environment variables**, isi:

   | Variabel | Isi |
   | --- | --- |
   | `DATABASE_URL` | dari langkah 1 |
   | `NEXTAUTH_SECRET` | rahasia acak **berbeda per client**: `openssl rand -base64 32` |
   | `NEXTAUTH_URL` | alamat situs, mis. `https://tokomaju-kasira.netlify.app` |
   | `NAMA_TOKO_DEFAULT` | (opsional) nama toko |

4. Jalankan deploy. Perintah build (`npm run build`) otomatis menjalankan `prisma migrate deploy`, sehingga tabel langsung dibuat.

## 3. Buat admin pertama dan identitas toko

Jalankan sekali dari komputer Anda, dengan `DATABASE_URL` milik client tersebut:

```bash
DATABASE_URL="<url database client>" \
ADMIN_USERNAME=admin ADMIN_PASSWORD="<min 8 karakter>" NAMA_TOKO="Toko Maju" \
npx prisma db seed
```

Seed ini **tidak menghapus data**. Admin hanya dibuat bila belum ada user.

## 4. Atur toko

1. Login ke dashboard client.
2. Buka menu **Pengaturan Toko**, lalu isi nama, alamat, telepon, logo (sebaiknya hitam-putih), dan catatan struk.
3. Buka menu **Users**, lalu buat akun untuk kasir.

## 5. Aplikasi kasir

1. Pasang APK Kasira di HP kasir.
2. Saat login, isi:
   - **Alamat server**: alamat dashboard client, misalnya `tokomaju-kasira.netlify.app`
   - **Username / password**: akun dari menu Users
3. Buka menu **Setting**, tekan **Cari Printer Bluetooth**, lalu pilih printernya. Printer akan diingat untuk pemakaian berikutnya.

APK umum bisa dipakai semua client. Bila ingin APK khusus satu client dengan alamat server yang sudah terisi, isi `VITE_DEFAULT_SERVER_URL` di `KasirAffandi/.env` sebelum build.

## Update ke semua client

Push ke `main` → setiap situs Netlify client otomatis build ulang dan menjalankan migrasi databasenya masing-masing.
Bila memakai banyak situs, pastikan **semua situs terhubung ke repo yang sama** dan auto-deploy aktif.
Perubahan yang memengaruhi aplikasi kasir (bentuk data API) membutuhkan APK baru untuk semua kasir.

## Keamanan

- Semua `/api/*` wajib login, kecuali `/api/auth/*`, `POST /api/mobile/login`, dan `GET /api/pengaturan-toko`.
- Dashboard memakai cookie sesi NextAuth. Aplikasi kasir memakai header `Authorization: Bearer <token>` (berlaku 30 hari).
- Mengganti `NEXTAUTH_SECRET` sebuah client akan mengeluarkan semua sesi dan kasir client itu.
