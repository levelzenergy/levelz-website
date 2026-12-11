/* Dates for the analytics, as UK calendar days (YYYY-MM-DD, Europe/London). */
const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" });
export const ukDay = (ts = Date.now()) => fmt.format(new Date(ts));
export const addDays = (day, n) => {
  const d = new Date(day + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
/* The new site went live on this UK day. The dashboard starts here: orders
   from the old Shopify site before it say nothing about this site. */
export const LAUNCH = "2026-10-16";
export const isDay = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const ukHour = (ts = Date.now()) => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", hour12: false }).format(new Date(ts)));
