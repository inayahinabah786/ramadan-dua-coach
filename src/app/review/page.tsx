import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ReviewView } from "@/components/ReviewView";

export const metadata: Metadata = pageMetadata({ title: "Favourites & revision", path: "/review" });

export default function ReviewPage() {
  return <ReviewView />;
}
