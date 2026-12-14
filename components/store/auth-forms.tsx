"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordChecklist, PasswordInput } from "@/components/ui/password-input";
import { Field } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/use-auth";
import { track } from "@/lib/analytics";
import { ApiError } from "@/lib/api";
import { loginSchema, registerSchema } from "@/lib/validators";

function safeNext(next: string | null, fallback: string) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

export function LoginForm({ admin = false }: { admin?: boolean }) {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async (v) => {
    setError(null);
    try {
      await login(v.email, v.password, { admin });
      router.replace(safeNext(params.get("next"), admin ? "/admin" : "/account"));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not sign in");
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <Field label="Email" htmlFor="email" error={formState.errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" {...register("email")} />
      </Field>
      <Field label="Password" htmlFor="password" error={formState.errors.password?.message}>
        <PasswordInput id="password" autoComplete="current-password" {...register("password")} />
      </Field>
      <Link href="/account/forgot-password" className="-mt-2 justify-self-end text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        Forgot password?
      </Link>
      {error && <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-destructive" role="alert">{error}</p>}
      <Button size="lg" disabled={formState.isSubmitting}>
        {formState.isSubmitting && <LoaderCircle className="animate-spin" />} Sign in
      </Button>
      {!admin && (
        <p className="text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link href={`/account/register${params.get("next") ? `?next=${encodeURIComponent(params.get("next")!)}` : ""}`} className="font-medium text-foreground underline underline-offset-4">
            Create an account
          </Link>
        </p>
      )}
    </form>
  );
}

export function RegisterForm() {
  const { register: signUp } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState, control, setError: setFieldError } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", phone: "", password: "", confirm: "" },
  });
  const [password, email, name] = useWatch({ control, name: ["password", "email", "name"] });

  const onSubmit = handleSubmit(async ({ confirm: _c, ...v }) => {
    void _c;
    setError(null);
    try {
      await signUp({ ...v, phone: v.phone || undefined });
      track.signUp();
      router.replace(safeNext(params.get("next"), "/account"));
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setFieldError("email", { message: e.message });
      else if (e instanceof ApiError && e.errors?.password) setFieldError("password", { message: e.errors.password[0] });
      else setError(e instanceof ApiError ? e.message : "Could not create account");
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <Field label="Full name" htmlFor="name" error={formState.errors.name?.message}>
        <Input id="name" autoComplete="name" {...register("name")} />
      </Field>
      <Field label="Email" htmlFor="email" error={formState.errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" {...register("email")} />
      </Field>
      <Field label="Mobile (optional)" htmlFor="phone" error={formState.errors.phone?.message}>
        <Input id="phone" type="tel" autoComplete="tel" placeholder="0300 1234567" {...register("phone")} />
      </Field>
      <Field label="Password" htmlFor="password" error={formState.errors.password?.message}>
        <PasswordInput id="password" autoComplete="new-password" aria-describedby="password-rules" {...register("password")} />
      </Field>
      <PasswordChecklist id="password-rules" password={password ?? ""} email={email} name={name} />
      <Field label="Confirm password" htmlFor="confirm" error={formState.errors.confirm?.message}>
        <PasswordInput id="confirm" autoComplete="new-password" {...register("confirm")} />
      </Field>
      {error && <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-destructive" role="alert">{error}</p>}
      <Button size="lg" disabled={formState.isSubmitting}>
        {formState.isSubmitting && <LoaderCircle className="animate-spin" />} Create account
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        By creating an account you agree to our{" "}
        <Link href="/policies/terms" className="underline">terms and conditions</Link> and{" "}
        <Link href="/policies/privacy" className="underline">privacy policy</Link>.
      </p>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/account/login" className="font-medium text-foreground underline underline-offset-4">Sign in</Link>
      </p>
    </form>
  );
}
