import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyDetailView } from "@/components/PropertyDetailView";
import { getPropertyById } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const property = await getPropertyById("sector-44");
  return {
    title: property
      ? `${property.name} (HUDA City Centre) | Gurugram Coworking`
      : "Flexespaces — Sector 44",
    description: property?.overview,
  };
}

export default async function Sector44Page() {
  const property = await getPropertyById("sector-44");
  if (!property) notFound();

  return <PropertyDetailView property={property} />;
}
