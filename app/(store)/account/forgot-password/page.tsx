import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/store/password-reset-forms";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-md">
        <h1 className="text-center font-display text-4xl tracking-tight">Forgot your password?</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">Enter your email and we&apos;ll send you a link to choose a new one.</p>
        <div className="mt-8 rounded-xl border bg-white p-6 sm:p-8">
          <ForgotPasswordForm />
        </div>
      </div>
    </div>
  );
}
