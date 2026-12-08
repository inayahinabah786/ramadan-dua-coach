import data from "../../data/giving.json";

export interface WellTotals {
  raised: number;
  goal: number;
  giftsFromApp: number | null;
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
  return handle === DIRECT_HANDLE && /muslim hands/i.test(li.variant?.title ?? "");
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

/** Live total for the well from Shopify orders, plus other_cad. Falls back to data/giving.json. */
export async function getWellTotals(): Promise<WellTotals> {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_ADMIN_TOKEN;
  if (!domain || !token) return fallbackTotals();

  try {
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
