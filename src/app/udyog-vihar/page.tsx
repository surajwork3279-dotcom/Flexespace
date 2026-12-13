import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyDetailView } from "@/components/PropertyDetailView";
import { getPropertyById } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const property = await getPropertyById("udyog-vihar");
  return {
    title: property
      ? `${property.name} | Corporate Coworking & Managed Offices`
      : "Flexespaces — Udyog Vihar, Gurugram",
    description: property?.overview,
  };
}

export default async function UdyogViharPage() {
  const property = await getPropertyById("udyog-vihar");
  if (!property) notFound();

  return <PropertyDetailView property={property} />;
}
