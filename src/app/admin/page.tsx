import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { getCurrentUser } from "@/lib/auth";
import {
  getAllSettings,
  getBlogs,
  getProperties,
  listPages,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard — Flexespaces CMS & SEO",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  const [pages, properties, blogs, settings] = user
    ? await Promise.all([
        listPages(),
        getProperties(),
        getBlogs(),
        getAllSettings(),
      ])
    : [[], [], [], null];

  return (
    <AdminDashboard
      initialUser={user}
      initialPages={pages}
      initialProperties={properties}
      initialBlogs={blogs}
      initialSettings={settings}
    />
  );
}
