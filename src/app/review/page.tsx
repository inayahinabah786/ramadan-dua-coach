import type { Metadata } from "next";
import { ReviewView } from "@/components/ReviewView";

export const metadata: Metadata = { title: "Favourites & revision · The Giving Well Du'a & Greetings Coach" };

export default function ReviewPage() {
  return <ReviewView />;
}
