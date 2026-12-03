/** Today's date (YYYY-MM-DD) in Asia/Riyadh, independent of server timezone. */
export const riyadhToday = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(d);
