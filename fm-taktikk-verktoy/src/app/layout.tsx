import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Navigation } from "@/components/navigation";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "FM Taktikk Verktøy",
  description: "Avansert verktøy for Football Manager taktikk og rotasjonsplanlegging",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="no" className={inter.variable}>
      <body className="min-h-screen bg-gray-50 font-sans antialiased">
        <Providers>
          <div className="flex min-h-screen">
            <Navigation />
            <main className="flex-1 lg:ml-64">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
