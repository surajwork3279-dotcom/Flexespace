import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/auth";
import { getBlogs, getProperties } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard — Flexespaces CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const [properties, blogs] = authenticated
    ? await Promise.all([getProperties(), getBlogs()])
    : [[], []];

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      initialProperties={properties}
      initialBlogs={blogs}
    />
  );
}
