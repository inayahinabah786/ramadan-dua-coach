import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { StartHereView } from "@/components/StartHereView";

export const metadata: Metadata = pageMetadata({ title: "New Muslim: Start Here", path: "/start" });

export default function StartPage() {
  return <StartHereView />;
}
