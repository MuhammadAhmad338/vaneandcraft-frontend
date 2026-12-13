import { Suspense } from "react";
import { AccountShell } from "@/components/store/account-shell";

// AccountShell reads the URL (active link, sign-in redirect), so it renders inside a Suspense boundary.
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="container-page min-h-[60vh] py-16" />}>
      <AccountShell>{children}</AccountShell>
    </Suspense>
  );
}
