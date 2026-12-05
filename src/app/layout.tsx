import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import "glisse/styles.css";
import "./globals.css";
import { cssVars } from "@/lib/design/tokens";
import { MotionRoot } from "@/lib/motion/MotionRoot";

const sans = localFont({
  variable: "--font-thmanyah-sans",
  display: "swap",
  src: [
    { path: "./fonts/thmanyahsans-Regular.woff2", weight: "400" },
    { path: "./fonts/thmanyahsans-Medium.woff2", weight: "500" },
    { path: "./fonts/thmanyahsans-Bold.woff2", weight: "700" },
  ],
});
const serif = localFont({ variable: "--font-thmanyah-serif", display: "swap", src: [{ path: "./fonts/thmanyahserifdisplay-Bold.woff2", weight: "700" }] });

export const metadata: Metadata = {
  title: "سهيل",
  description: "رفيق مشوارك في جدة والرياض ومكة",
  applicationName: "سهيل",
  appleWebApp: { capable: true, title: "سهيل", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: cssVars.bg,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await headers(); // per-request nonce CSP requires dynamic rendering
  return (
    // data-theme="light": glisse follows the system dark mode otherwise (V4 §6.1); Suhail is light-only by design.
    <html lang="ar" dir="rtl" data-theme="light" className={`${sans.variable} ${serif.variable}`}>
      <body><MotionRoot>{children}</MotionRoot></body>
    </html>
  );
}
