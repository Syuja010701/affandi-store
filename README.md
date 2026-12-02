# Kasira Admin

Dashboard admin dan API untuk **Kasira**, sistem kasir toko yang dipakai banyak client.
Next.js 15 + Prisma (PostgreSQL) + NextAuth, deploy di Netlify.
Aplikasi kasir Android ada di repo `KasirAffandi` (kasira-mobile).

- Setiap client = 1 situs Netlify + 1 database. Lihat **[DEPLOY_CLIENT.md](./DEPLOY_CLIENT.md)**.
- Identitas toko (nama, logo, alamat, struk) diatur di menu **Pengaturan Toko**, bukan di kode.

```bash
cp .env.example .env     # isi DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL
npm install
npx prisma migrate dev
ADMIN_PASSWORD="rahasia123" npx prisma db seed
npm run dev
```
