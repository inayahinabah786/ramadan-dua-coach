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

/** True during the month of Ramadan (Umm al-Qurā calendar; local moon sighting can differ by a day). Call in the browser only. */
export function isRamadan(date = new Date()): boolean {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric" }).formatToParts(date);
    return Number(parts.find((p) => p.type === "month")?.value) === 9;
  } catch {
    return false;
  }
}
