import type { Metadata } from "next";
import { AdminLoader } from "@/components/admin/AdminLoader";

export const metadata: Metadata = {
  title: "Catalogue editor",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminLoader />;
}
