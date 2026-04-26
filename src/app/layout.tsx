import type { Metadata } from "next";
import { Bitter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AppHeader } from "@/components/AppHeader";

const displayFont = Bitter({
  variable: "--font-display",
  subsets: ["latin"],
});

const bodyFont = Space_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "P4 Twitter Clone",
  description: "Clon funcional de Twitter para la practica 4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${displayFont.variable} ${bodyFont.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <AppHeader />
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-8 pt-6 sm:px-6">
          {children}
        </main>
      </body>
    </html>
  );
}
