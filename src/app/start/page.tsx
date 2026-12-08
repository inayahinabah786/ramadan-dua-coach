import type { Metadata } from "next";
import { StartHereView } from "@/components/StartHereView";

export const metadata: Metadata = { title: "New Muslim: Start Here · The Giving Well Du'a & Greetings Coach" };

export default function StartPage() {
  return <StartHereView />;
}
