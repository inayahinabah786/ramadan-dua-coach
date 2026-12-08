import data from "../../data/giving.json";

const UTM = "utm_source=dua-coach&utm_medium=app";

/** Community Water Well & Collective Du'a product ($50–$1,200 shares). Override with NEXT_PUBLIC_DONATION_URL. */
export const WELL_URL =
  process.env.NEXT_PUBLIC_DONATION_URL ||
  `https://www.thegivingwell.ca/products/community-water-well-collective-dua-sadaqah-jariyah?${UTM}&utm_campaign=well`;

/** Direct Donation, preset to the $10 / Muslim Hands Canada (Water Well Project) variant. */
export const GIVE_10_URL = `https://www.thegivingwell.ca/products/sadaqah-jariyah-direct-donation?variant=68881961386178&${UTM}&utm_campaign=give10`;

export const LEDGER_URL = `https://www.thegivingwell.ca/pages/our-promise?${UTM}&utm_campaign=ledger`;

export const wellGoal = data.goal_cad;
export const wellRaised = data.raised_cad;
export const wellUpdated = data.updated;

export const formatCad = (n: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);

/** Qaf passage for the Collective Du'a (al-ʿAjlūnī, Kashf al-Khafāʾ no. 550). */
export const CUSTOM_DUA_SOURCE_URL = "https://qaf.ai/passages/57c02877-7642-5530-83e9-fc217ede1b4f";
