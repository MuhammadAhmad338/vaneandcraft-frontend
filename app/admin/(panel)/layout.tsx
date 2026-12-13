import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";

// AdminShell reads the URL (active link, sign-in redirect), so it renders inside a Suspense boundary.
export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-muted/40" />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
