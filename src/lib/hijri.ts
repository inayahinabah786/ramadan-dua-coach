/** True during the last ten nights of Ramadan (Umm al-Qurā calendar). Call in the browser only. */
export function isLastTenNights(date = new Date()): boolean {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric", day: "numeric" }).formatToParts(date);
    const month = Number(parts.find((p) => p.type === "month")?.value);
    const day = Number(parts.find((p) => p.type === "day")?.value);
    return month === 9 && day >= 20;
  } catch {
    return false;
  }
}
