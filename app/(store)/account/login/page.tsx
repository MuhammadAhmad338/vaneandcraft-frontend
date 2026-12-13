import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/store/auth-forms";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-md">
        <h1 className="text-center font-display text-4xl tracking-tight">Welcome back</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">Sign in to track orders and check out faster.</p>
        <div className="mt-8 rounded-xl border bg-white p-6 sm:p-8">
          <Suspense><LoginForm /></Suspense>
        </div>
      </div>
    </div>
  );
}
