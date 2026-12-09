import type { Metadata } from "next";
import { AccountView } from "@/components/AccountView";

export const metadata: Metadata = { title: "Save your progress · The Giving Well Du'a & Greetings Coach" };

export default function AccountPage() {
  return <AccountView />;
}
