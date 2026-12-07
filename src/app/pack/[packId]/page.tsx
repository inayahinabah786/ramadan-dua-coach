import { notFound } from "next/navigation";
import { PracticeView } from "@/components/PracticeView";
import { getPack, packs } from "@/lib/packs";

export function generateStaticParams() {
  return packs.map((p) => ({ packId: p.id }));
}

export default async function PackPage({ params }: { params: Promise<{ packId: string }> }) {
  const { packId } = await params;
  const pack = getPack(packId);
  if (!pack) notFound();
  return <PracticeView pack={pack} />;
}
