import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/store/password-reset-forms";

// The URL carries the reset token: keep it out of search engines and out of Referer headers.
export const metadata: Metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" };

export default function ResetPasswordPage() {
  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-md">
        <h1 className="text-center font-display text-4xl tracking-tight">Choose a new password</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">You&apos;ll be signed out on all other devices.</p>
        <div className="mt-8 rounded-xl border bg-white p-6 sm:p-8">
          <Suspense>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
