import { Suspense } from "react";
import { LoginForm } from "@/components/store/auth-forms";

export const metadata = { title: "Admin sign in" };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#171412] p-4">
      <div className="w-full max-w-sm rounded-2xl bg-background p-8 shadow-2xl">
        <p className="font-display text-2xl">Vane &amp; Craft</p>
        <p className="mt-1 text-sm text-muted-foreground">Sign in to the admin dashboard</p>
        <div className="mt-8">
          <Suspense>
            <LoginForm admin />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
