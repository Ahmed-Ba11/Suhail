/** Internal /dev pages: always in development; in production only with an explicit SUHAIL_DEV_PAGES=1 (E2E snapshots). */
export function devPagesAllowed(env: { NODE_ENV?: string; SUHAIL_DEV_PAGES?: string } = process.env): boolean {
  return env.NODE_ENV !== "production" || env.SUHAIL_DEV_PAGES === "1";
}
