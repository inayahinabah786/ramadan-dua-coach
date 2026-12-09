import "server-only";

/**
 * LaunchGood public API (https://developers.launchgood.com/docs/create-an-app).
 * OAuth2 client credentials; scopes campaigns:read and organizations:read.
 * The secret stays on the server. Limit: 1,000 requests an hour per app, so responses are cached.
 */

const BASE = "https://api2.launchgood.com";

export const CATEGORIES = [
  "food-water",
  "mosque-community",
  "education",
  "women",
  "orphans",
  "refugee",
  "emergency-relief",
  "health",
  "creative",
  "qurbani",
  "other",
] as const;
export type Category = (typeof CATEGORIES)[number];
export const SORTS = ["almost_funded", "newest", "needs_love", "ending_soon"] as const;
export type Sort = (typeof SORTS)[number];

interface Money {
  amountMinor: number;
  currency: string;
}

interface RawCampaign {
  id: string;
  slug: string;
  url: string;
  name: string;
  status: string;
  categories: string[];
  goal: Money | null;
  raised: Money;
  donationCount: number;
  fundedPercentage: number;
  daysLeft: number | null;
  zakatEligible: boolean;
  zakatVerified: boolean;
  country: string | null;
  location: string | null;
  imageUrl: string | null;
  organization: { id: string; name: string } | null;
  creatorName?: string | null;
}

/** What the app shows. Amounts are in major units (dollars, not cents). */
export interface Campaign {
  id: string;
  name: string;
  url: string;
  imageUrl: string | null;
  organization: string | null;
  location: string | null;
  raised: number;
  goal: number | null;
  currency: string;
  fundedPercentage: number;
  donationCount: number;
  daysLeft: number | null;
  zakatVerified: boolean;
  status: string;
}

function config() {
  const clientId = process.env.LAUNCHGOOD_CLIENT_ID?.trim();
  const clientSecret = process.env.LAUNCHGOOD_CLIENT_SECRET?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

export function isLaunchGoodConfigured() {
  return config() !== null;
}

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  const cfg = config();
  if (!cfg) throw new Error("LaunchGood is not configured");
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  const res: Response = await fetch(`${BASE}/oauth/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`LaunchGood token request failed (${res.status})`);
  const json = (await res.json()) as { access_token: string; expires_in?: number };
  // Tokens last about 15 minutes; trust the server's expires_in.
  cachedToken = { value: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 900) * 1000 };
  return json.access_token;
}

async function lgFetch<T>(path: string, revalidate: number): Promise<T> {
  const token = await getToken();
  const res: Response = await fetch(`${BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    next: { revalidate },
  });
  if (res.status === 401) cachedToken = null;
  if (!res.ok) throw new Error(`LaunchGood ${path.split("?")[0]} failed (${res.status})`);
  return (await res.json()) as T;
}

/** Minor units per currency (JPY etc. have none). */
function toMajor(m: Money): number {
  const zeroDecimal = new Set(["JPY", "KRW", "IDR", "VND", "CLP", "ISK", "HUF", "UGX"]);
  return zeroDecimal.has(m.currency) ? m.amountMinor : m.amountMinor / 100;
}

function shape(c: RawCampaign): Campaign {
  return {
    id: c.id,
    name: c.name,
    url: c.url,
    imageUrl: c.imageUrl,
    organization: c.organization?.name ?? c.creatorName ?? null,
    location: c.location,
    raised: toMajor(c.raised),
    goal: c.goal ? toMajor(c.goal) : null,
    currency: c.raised.currency,
    fundedPercentage: c.fundedPercentage,
    donationCount: c.donationCount,
    daysLeft: c.daysLeft,
    zakatVerified: c.zakatVerified,
    status: c.status,
  };
}

/** Active public campaigns, e.g. listCampaigns({ categories: ["food-water"], sort: "almost_funded" }). */
export async function listCampaigns(opts: {
  q?: string;
  categories?: Category[];
  sort?: Sort;
  countries?: string[];
  zakatVerified?: boolean;
  limit?: number;
}): Promise<Campaign[]> {
  const params = new URLSearchParams();
  if (opts.q) params.set("q", opts.q.slice(0, 120));
  if (opts.categories?.length) params.set("categories", opts.categories.join(","));
  if (opts.sort) params.set("sort", opts.sort);
  if (opts.countries?.length) params.set("countries", opts.countries.join(","));
  if (opts.zakatVerified) params.set("zakatVerified", "true");
  params.set("limit", String(Math.min(Math.max(opts.limit ?? 10, 1), 50)));
  const json = await lgFetch<{ data: RawCampaign[] }>(`/campaigns?${params}`, 3600);
  // The API also serves completed and failed campaigns; only show ones people can still give to.
  return json.data.filter((c) => c.status === "active" && c.daysLeft !== 0).map(shape);
}

export async function getCampaign(id: string): Promise<Campaign | null> {
  if (!/^[1-9][0-9]{0,9}$/.test(id)) return null;
  try {
    return shape(await lgFetch<RawCampaign>(`/campaigns/${id}`, 3600));
  } catch {
    return null;
  }
}

/**
 * The Giving Well's own LaunchGood campaign for the Collective Du'a Community Well, if one is set
 * (LAUNCHGOOD_WELL_CAMPAIGN_ID, the number in the campaign's admin URL or from the API).
 */
export function wellCampaignId(): string | null {
  const id = process.env.LAUNCHGOOD_WELL_CAMPAIGN_ID?.trim();
  return id && /^[1-9][0-9]{0,9}$/.test(id) ? id : null;
}

export async function getWellCampaign(): Promise<Campaign | null> {
  const id = wellCampaignId();
  if (!id || !isLaunchGoodConfigured()) return null;
  const c = await getCampaign(id);
  // Never promote a finished, failed or wrong campaign as ours: it must still be taking gifts.
  if (!c || c.status !== "active") return null;
  // It's our campaign: name The Giving Well rather than the personal account that created it.
  return { ...c, organization: "The Giving Well" };
}
