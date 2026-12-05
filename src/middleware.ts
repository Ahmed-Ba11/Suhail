import { NextResponse, type NextRequest } from "next/server";

/** Per-request nonce CSP (Next.js recommended pattern). Google Maps JS is the only third-party script. */
export function middleware(req: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const dev = process.env.NODE_ENV === "development";
  // HTTPS-only directives: WebKit honours HSTS/upgrade even on http://localhost and would break local runs.
  const https = req.headers.get("x-forwarded-proto") === "https";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://maps.googleapis.com${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https://*.googleapis.com https://*.gstatic.com https://*.google.com https://*.googleusercontent.com",
    "font-src 'self' https://fonts.gstatic.com",
    "connect-src 'self' https://*.supabase.co https://maps.googleapis.com https://*.googleapis.com https://*.google.com https://*.gstatic.com data: blob:",
    "worker-src 'self' blob:",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    // Only behind HTTPS (Vercel sets x-forwarded-proto): on http://localhost WebKit would rewrite every asset to https.
    ...(https ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp); // Next.js reads the nonce from here and tags its scripts
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("Content-Security-Policy", csp);
  if (https) res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  return res;
}

export const config = {
  // Folder exclusions end with "/" so a future page like /places-near or /icons-help still gets the CSP.
  matcher: [{ source: "/((?!api/|_next/static/|_next/image|places/|icons/|sw\.js$|favicon\.ico$).*)", missing: [{ type: "header", key: "next-router-prefetch" }] }],
};
