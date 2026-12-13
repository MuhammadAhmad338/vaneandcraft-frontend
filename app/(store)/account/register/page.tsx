import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/store/auth-forms";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-md">
        <h1 className="text-center font-display text-4xl tracking-tight">Create an account</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">Save addresses, track orders and keep a wishlist.</p>
        <div className="mt-8 rounded-xl border bg-white p-6 sm:p-8">
          <Suspense><RegisterForm /></Suspense>
        </div>
      </div>
    </div>
  );
}
