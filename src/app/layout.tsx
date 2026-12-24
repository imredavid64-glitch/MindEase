import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// next/font's Inter has no arabic/devanagari/bengali subsets; those scripts use the
// Noto fallbacks listed in globals.css.
const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic", "greek", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MindEase - Find Mental Health Resources Near You",
  description:
    "A multilingual navigator for youth mental health resources, crisis support, and community care. Find counselors, clinics, peer support groups, and crisis lines in 7 languages.",
  keywords: ["mental health", "crisis", "therapy", "counseling", "youth", "resources", "988", "suicide prevention"],
  authors: [{ name: "MindEase Team" }],
  openGraph: {
    type: "website",
    title: "MindEase - Find Mental Health Resources Near You",
    description: "A multilingual navigator for youth mental health resources, crisis support, and community care.",
    siteName: "MindEase",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`} suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}
