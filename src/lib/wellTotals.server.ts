import data from "../../data/giving.json";
import { getWellCampaign } from "./launchgood.server";

export interface WellTotals {
  raised: number;
  goal: number;
  giftsFromApp: number | null;
  /** Part of raised that came through The Giving Well's LaunchGood campaign (CAD), if one is set. */
  launchgood?: number;
  live: boolean;
  updated: string;
}

const WELL_HANDLE = "community-water-well-collective-dua-sadaqah-jariyah";
const DIRECT_HANDLE = "sadaqah-jariyah-direct-donation";
const API_VERSION = "2025-10";

const QUERY = `query WellOrders($cursor: String) {
  orders(first: 100, after: $cursor, query: "financial_status:paid OR financial_status:partially_paid OR financial_status:partially_refunded") {
    pageInfo { hasNextPage endCursor }
    nodes {
      customerJourneySummary {
        firstVisit { utmParameters { source } }
        lastVisit { utmParameters { source } }
      }
      lineItems(first: 50) {
        nodes {
          currentQuantity
          originalUnitPriceSet { shopMoney { amount } }
          product { handle }
          variant { title }
        }
      }
    }
  }
}`;

type LineItem = {
  currentQuantity: number;
  originalUnitPriceSet: { shopMoney: { amount: string } };
  product: { handle: string } | null;
  variant: { title: string } | null;
};
type Order = {
  customerJourneySummary: {
    firstVisit: { utmParameters: { source: string | null } | null } | null;
    lastVisit: { utmParameters: { source: string | null } | null } | null;
  } | null;
  lineItems: { nodes: LineItem[] };
};

function isWellGift(li: LineItem): boolean {
  const handle = li.product?.handle;
  if (handle === WELL_HANDLE) return true;
  return handle === DIRECT_HANDLE && /idrf|muslim hands/i.test(li.variant?.title ?? "");
}

function fromApp(o: Order): boolean {
  const j = o.customerJourneySummary;
  return [j?.firstVisit?.utmParameters?.source, j?.lastVisit?.utmParameters?.source].includes("dua-coach");
}

export const fallbackTotals = (): WellTotals => ({
  raised: data.raised_cad,
  goal: data.goal_cad,
  giftsFromApp: null,
  live: false,
  updated: data.updated,
});

/** Accepts "my-store", "my-store.myshopify.com" or a full https:// URL. */
function normalizeDomain(raw: string): string {
  const host = raw.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  return host.includes(".") ? host : `${host}.myshopify.com`;
}

let cachedToken: { value: string; expiresAt: number } | null = null;

/**
 * Dev Dashboard apps don't get a permanent Admin token. They exchange their client ID and
 * secret for one (client credentials grant) that lasts 24 hours, so we fetch and cache it here.
 * A static SHOPIFY_ADMIN_TOKEN (legacy custom app) still works and takes priority.
 */
async function getAccessToken(domain: string): Promise<string | null> {
  const staticToken = process.env.SHOPIFY_ADMIN_TOKEN;
  if (staticToken) return staticToken;

  const clientId = process.env.SHOPIFY_CLIENT_ID;
  const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  if (cachedToken && Date.now() < cachedToken.expiresAt) return cachedToken.value;

  const res = await fetch(`https://${domain}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Shopify token ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as { access_token: string; expires_in?: number };
  // Refresh 5 minutes before Shopify's stated expiry (usually 86399 seconds).
  const lifetime = Math.max((json.expires_in ?? 86399) - 300, 60);
  cachedToken = { value: json.access_token, expiresAt: Date.now() + lifetime * 1000 };
  return json.access_token;
}

/** Live total for the well from Shopify orders, plus other_cad. Falls back to data/giving.json. */
async function getShopifyTotals(): Promise<WellTotals> {
  const rawDomain = process.env.SHOPIFY_STORE_DOMAIN;
  if (!rawDomain) return fallbackTotals();
  const domain = normalizeDomain(rawDomain);

  try {
    const token = await getAccessToken(domain);
    if (!token) return fallbackTotals();

    let raised = 0;
    let giftsFromApp = 0;
    let cursor: string | null = null;
    for (let page = 0; page < 20; page++) {
      const res: Response = await fetch(`https://${domain}/admin/api/${API_VERSION}/graphql.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
        body: JSON.stringify({ query: QUERY, variables: { cursor } }),
        next: { revalidate: 3600 },
      });
      if (!res.ok) throw new Error(`Shopify ${res.status}`);
      const json = (await res.json()) as {
        errors?: unknown;
        data: { orders: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: Order[] } };
      };
      if (json.errors) throw new Error("Shopify query error");
      const orders = json.data.orders;
      for (const o of orders.nodes) {
        const wellItems = o.lineItems.nodes.filter(isWellGift);
        if (!wellItems.length) continue;
        raised += wellItems.reduce((s, li) => s + li.currentQuantity * Number(li.originalUnitPriceSet.shopMoney.amount), 0);
        if (fromApp(o)) giftsFromApp++;
      }
      if (!orders.pageInfo.hasNextPage) break;
      cursor = orders.pageInfo.endCursor;
    }
    return {
      raised: Math.round(raised + (data.other_cad ?? 0)),
      goal: data.goal_cad,
      giftsFromApp,
      live: true,
      updated: new Date().toISOString().slice(0, 10),
    };
  } catch (err) {
    console.error("well totals:", err);
    return fallbackTotals();
  }
}

/** LaunchGood gifts to our own well campaign, counted only when the campaign is in CAD. */
async function getLaunchGoodCad(): Promise<number> {
  try {
    const c = await getWellCampaign();
    if (!c) return 0;
    if (c.currency !== "CAD") {
      console.error(`well totals: LaunchGood well campaign is in ${c.currency}, not CAD; not added`);
      return 0;
    }
    return c.raised;
  } catch {
    return 0;
  }
}

/** Shopify (or the giving.json fallback) plus The Giving Well's LaunchGood campaign, toward the one well. */
export async function getWellTotals(): Promise<WellTotals> {
  const [shop, lg] = await Promise.all([getShopifyTotals(), getLaunchGoodCad()]);
  if (!lg) return shop;
  return { ...shop, raised: Math.round(shop.raised + lg), launchgood: Math.round(lg) };
}
