"use client";

import dynamic from "next/dynamic";

// The editor reads browser storage and images, so it only runs in the browser.
const AdminEditor = dynamic(() => import("./AdminEditor").then((m) => m.AdminEditor), {
  ssr: false,
  loading: () => <p style={{ padding: "2rem" }}>Loading editor…</p>,
});

export function AdminLoader() {
  return <AdminEditor />;
}
