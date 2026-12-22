import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyDetailView } from "@/components/PropertyDetailView";
import { getPropertyById } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const property = await getPropertyById("sector-32");
  return {
    title: property
      ? `${property.name} | Gurugram Coworking & Managed Offices`
      : "Flexespaces — Sector 32",
    description: property?.overview,
  };
}

export default async function Sector32Page() {
  const property = await getPropertyById("sector-32");
  if (!property) notFound();

  return <PropertyDetailView property={property} />;
}
