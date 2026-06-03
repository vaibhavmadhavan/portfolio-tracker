import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Portfolio Tracker",
  description: "Personal investment portfolio tracker",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 text-gray-900 min-h-screen`}>
        <nav className="border-b bg-white px-6 py-3 flex gap-6 text-sm font-medium">
          <Link href="/" className="hover:text-blue-600">Dashboard</Link>
          <Link href="/holdings" className="hover:text-blue-600">Holdings</Link>
          <Link href="/history" className="hover:text-blue-600">History</Link>
          <Link href="/settings" className="hover:text-blue-600">Settings</Link>
        </nav>
        <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
