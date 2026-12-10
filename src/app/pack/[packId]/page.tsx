import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { PracticeView } from "@/components/PracticeView";
import { getPack, packs } from "@/lib/packs";

export function generateStaticParams() {
  return packs.map((p) => ({ packId: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ packId: string }> }): Promise<Metadata> {
  const { packId } = await params;
  const pack = getPack(packId);
  if (!pack) return {};
  return pageMetadata({ title: pack.title, description: pack.intro || undefined, path: `/pack/${pack.id}` });
}

export default async function PackPage({ params }: { params: Promise<{ packId: string }> }) {
  const { packId } = await params;
  const pack = getPack(packId);
  if (!pack) notFound();
  return <PracticeView pack={pack} />;
}
