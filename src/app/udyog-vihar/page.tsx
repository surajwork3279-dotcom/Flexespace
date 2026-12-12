import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PropertyDetailView } from "@/components/PropertyDetailView";
import { TopUtilityBar } from "@/components/TopUtilityBar";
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

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <TopUtilityBar />
      <Header activePage="coworking" />
      <PropertyDetailView property={property} />
      <Footer activePage="coworking" />
    </div>
  );
}
