import type { Metadata, Viewport } from "next";
import "./globals.css";
import { TopNav } from "@/components/layout/TopNav";

export const metadata: Metadata = {
  title: "ArrowLive",
  description: "Live archery tournament results",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @next/next/no-before-interactive-script-outside-document */}
        <script
          id="theme-init"
          // biome-ignore lint: inline script intentional for FOUC prevention
          dangerouslySetInnerHTML={{ __html: `(function(){try{if(localStorage.getItem('arrowlive-theme')==='dark')document.documentElement.setAttribute('data-theme','dark')}catch(e){}})();` }}
        />
      </head>
      <body className="h-full flex flex-col overflow-hidden" style={{ background: "var(--bg-primary)" }}>
        <TopNav />
        <main className="flex-1 overflow-hidden p-3 flex flex-col min-h-0" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))', paddingLeft: 'max(0.75rem, env(safe-area-inset-left))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
