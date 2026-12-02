// app/layout.tsx
import { ThemeModeScript } from 'flowbite-react';
import './globals.css';
import LayoutWrapper from './partials/LayoutWrapper';
import SessionProviderWrapper from './partials/sessionProvider';
import { DEFAULT_PENGATURAN_TOKO, getPengaturanToko } from '@/lib/pengaturanToko';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  try {
    const toko = await getPengaturanToko();
    return { title: toko.namaToko, description: `Dashboard ${toko.namaToko}` };
  } catch {
    return { title: DEFAULT_PENGATURAN_TOKO.namaToko };
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning>
      <head>
        <ThemeModeScript />
      </head>
      <body className="dark:bg-gray-900 bg-white">
      <SessionProviderWrapper>
          <LayoutWrapper>{children}</LayoutWrapper>
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
