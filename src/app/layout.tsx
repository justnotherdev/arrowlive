import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { TopNav } from "@/components/layout/TopNav";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";

export const metadata: Metadata = {
  title: "ArrowLive",
  description: "Live archery tournament results",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ArrowLive",
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const theme = jar.get('arrowlive-theme')?.value === 'dark' ? 'dark' : undefined;

  return (
    <html lang="en" className="h-full" suppressHydrationWarning style={{ background: "var(--bg-card)" }} {...(theme ? { 'data-theme': theme } : {})}>
      <body className="h-full flex flex-col overflow-hidden">
        <TopNav />
        <ServiceWorkerRegistrar />
        <main className="flex-1 overflow-hidden p-3 flex flex-col min-h-0 bg-[var(--bg-primary)]" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))', paddingLeft: 'max(0.75rem, env(safe-area-inset-left))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
