import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyDetailView } from "@/components/PropertyDetailView";
import { getPropertyById } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const property = await getPropertyById("residences");
  return {
    title: property
      ? `${property.name} | Corporate Coliving & Guest Houses`
      : "Flexespaces Residences — Gurugram",
    description: property?.overview,
  };
}

export default async function SushantLokResidencesPage() {
  const property = await getPropertyById("residences");
  if (!property) notFound();

  return <PropertyDetailView property={property} />;
}
