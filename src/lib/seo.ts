import type { Metadata } from "next";

export const APP_NAME = "The Giving Well Du'a & Greetings Coach";
export const SHARE_DESCRIPTION =
  "Practise du'as, the athan and your prayer out loud, with one gentle tip at a time. Free for new Muslims, no account needed.";

/**
 * Title, description and share-card tags for one page, so a shared link shows that page's
 * name and URL rather than the home page's. Next replaces openGraph/twitter as a whole, so
 * every field is set here.
 */
/** The share card made by src/app/opengraph-image.tsx. Listed explicitly because a page's own openGraph replaces the inherited one. */
const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "The Giving Well Du'a & Greetings Coach: say your du'as out loud, with confidence",
};

export function pageMetadata(opts: { title?: string; description?: string; path: string }): Metadata {
  const title = opts.title ? `${opts.title} · ${APP_NAME}` : APP_NAME;
  const description = opts.description ?? SHARE_DESCRIPTION;
  return {
    title,
    description,
    openGraph: { type: "website", siteName: APP_NAME, title, description, url: opts.path, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
  };
}
