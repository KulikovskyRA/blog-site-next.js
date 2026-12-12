import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NEXT.JS BLOG",
  description: "Next.js site ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
          <div className="flex w-full max-w-3xl flex-1 flex-col bg-white dark:bg-black">
            <main className="flex flex-1 flex-col items-center px-6 py-8 sm:items-start sm:px-16">
              {children}
            </main>

            <footer className="flex items-center justify-center px-6 py-4 text-zinc-500 sm:justify-start sm:px-16 text-xs">
              2026 All rights reserved
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
