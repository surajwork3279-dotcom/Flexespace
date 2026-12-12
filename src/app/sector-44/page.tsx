import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PropertyDetailView } from "@/components/PropertyDetailView";
import { TopUtilityBar } from "@/components/TopUtilityBar";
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

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <TopUtilityBar />
      <Header activePage="sector-44" />
      <PropertyDetailView property={property} />
      <Footer activePage="sector-44" />
    </div>
  );
}
