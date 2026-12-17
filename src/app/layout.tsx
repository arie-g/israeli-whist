import type { Metadata } from "next";
import { Heebo, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  variable: "--font-heebo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ויסט ישראלי | Israeli Whist — משחק קלפים והכרזות מדויקות",
  description:
    "Play authentic Israeli Whist (ויסט ישראלי) against smart AI opponents. Minimum 6 trump auction, 13-sum restriction, Under/Over dynamics, and exact contract scoring.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl" className={`${inter.variable} ${heebo.variable}`}>
      <body className="antialiased bg-[#072619] text-slate-100 selection:bg-emerald-400/30 selection:text-emerald-100">
        {children}
      </body>
    </html>
  );
}
