import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import "glisse/styles.css";
import "./globals.css";
import { cssVars } from "@/lib/design/tokens";
import { MotionRoot } from "@/lib/motion/MotionRoot";
import { AppChrome } from "@/components/screens/AppChrome";

const FIRST_RUN = `try{if(location.pathname==="/"){var s=JSON.parse(localStorage.getItem("suhail:v1")||"{}");if(!s||!s.city)location.replace("/welcome")}}catch(e){}`;

const sans = localFont({
  variable: "--font-thmanyah-sans",
  display: "swap",
  src: [
    { path: "./fonts/thmanyahsans-Regular.woff2", weight: "400" },
    { path: "./fonts/thmanyahsans-Medium.woff2", weight: "500" },
    { path: "./fonts/thmanyahsans-Bold.woff2", weight: "700" },
  ],
});
const serif = localFont({ variable: "--font-thmanyah-serif", display: "swap", src: [{ path: "./fonts/thmanyahserifdisplay-Bold.woff2", weight: "700" }, { path: "./fonts/thmanyahserifdisplay-Black.woff2", weight: "900" }] });

export const metadata: Metadata = {
  title: "سهيل",
  description: "رفيق مشوارك في جدة والرياض ومكة",
  applicationName: "سهيل",
  appleWebApp: { capable: true, title: "سهيل", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  // §6: iOS reads the home-screen icon from <link rel="apple-touch-icon">, not the manifest; without it, a screenshot
  icons: { icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }], apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: cssVars.bg,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined; // per-request nonce CSP requires dynamic rendering
  return (
    // data-theme="light": glisse follows the system dark mode otherwise (V4 §6.1); Suhail is light-only by design.
    <html lang="ar" dir="rtl" data-theme="light" className={`${sans.variable} ${serif.variable}`}>
      <head>
        {/* first run: no city on this phone yet → the welcome, before the home paints (no flash). Reads one key, sends nothing. */}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: FIRST_RUN }} />
      </head>
      <body><MotionRoot>{children}<AppChrome /></MotionRoot></body>
    </html>
  );
}
