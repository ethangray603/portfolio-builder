import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import NavBar from "./components/NavBar";   // 👈 add this if you created NavBar
import Footer from "./components/Footer";   // 👈 your footer

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PortfolioWise",
  description: "Smarter portfolios, powered by AI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} bg-slate-900 text-slate-100 antialiased`}
      >
        <NavBar />   {/* 👈 shows on every page */}
        {children}
        <Footer />   {/* 👈 footer now on every page */}
      </body>
    </html>
  );
}
