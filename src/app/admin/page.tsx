import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import {
  getContactSettings,
  getDashboardStats,
  getSiteMediaSettings,
  listCategories,
  listGalleryImages,
  listProducts,
} from "@/lib/db";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Console",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    return <AdminLoginForm />;
  }

  const [stats, products, categories, gallery, contact, siteMedia] =
    await Promise.all([
      getDashboardStats(),
      listProducts(),
      listCategories(),
      listGalleryImages(),
      getContactSettings(),
      getSiteMediaSettings(),
    ]);

  return (
    <AdminDashboard
      adminUsername={session.username}
      initialStats={stats}
      initialProducts={products}
      initialCategories={categories}
      initialGallery={gallery}
      initialContact={contact}
      initialSiteMedia={siteMedia}
    />
  );
}
