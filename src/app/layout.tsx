import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { getLocaleServer } from "@/lib/i18n";
import { LanguageProvider } from "@/components/LanguageProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Débloque-moi — Bac Mauritanie",
  description:
    "Indices progressifs et corrections pour les bacheliers mauritaniens.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#5b4dff",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocaleServer();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Police Thmanyah (arabe + latin) — servie par jsDelivr, non hébergée ici.
            Licence : https://font.thmanyah.com/licenses */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/@dawod/thmanyah-font-web/index.css"
        />
      </head>
      <body className="app-bg min-h-full flex flex-col text-ink">
        <LanguageProvider initialLocale={locale}>
          <Header />
          <div className="flex-1 pb-24 sm:pb-0">
            {children}
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}

