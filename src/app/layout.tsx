import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import "glisse/styles.css";
import "./globals.css";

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
  themeColor: "#F4EFE6",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await headers(); // per-request nonce CSP requires dynamic rendering
  return (
    <html lang="ar" dir="rtl" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
