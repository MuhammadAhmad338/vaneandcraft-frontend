"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { UserDTO } from "@/types/api";
import { LoaderCircle, MailCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordChecklist, PasswordInput } from "@/components/ui/password-input";
import { Field } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/use-auth";
import { ApiError, apiPost } from "@/lib/api";
import { forgotPasswordSchema, resetPasswordSchema } from "@/lib/validators";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    setError(null);
    try {
      await apiPost("/auth/forgot-password", { email });
      setSentTo(email);
    } catch (e) {
      setError(e instanceof ApiError && e.status === 429 ? "Too many requests. Please wait a few minutes and try again." : "Something went wrong. Please try again.");
    }
  });

  if (sentTo)
    return (
      <div className="text-center" role="status">
        <MailCheck className="mx-auto size-10 stroke-[1.25]" />
        <p className="mt-4 font-medium">Check your email</p>
        <p className="mt-2 text-sm text-muted-foreground">
          If an account exists for <span className="font-medium text-foreground">{sentTo}</span>, we&apos;ve sent a link to reset your password. It
          expires in 30 minutes. Check your spam folder if you don&apos;t see it.
        </p>
        <Button variant="outline" className="mt-6" asChild>
          <Link href="/account/login">Back to sign in</Link>
        </Button>
      </div>
    );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <Field label="Email" htmlFor="email" error={formState.errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" autoFocus {...register("email")} />
      </Field>
      {error && <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-destructive" role="alert">{error}</p>}
      <Button size="lg" disabled={formState.isSubmitting}>
        {formState.isSubmitting && <LoaderCircle className="animate-spin" />} Send reset link
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link href="/account/login" className="font-medium text-foreground underline underline-offset-4">Sign in</Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const router = useRouter();
  const { setUser } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState, control, setError: setFieldError } = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirm: "" },
  });
  const password = useWatch({ control, name: "password" });

  if (!/^[a-f0-9]{64}$/.test(token))
    return <InvalidLink message="This reset link is incomplete. Open the link from your email again, or request a new one." />;

  const onSubmit = handleSubmit(async (v) => {
    setError(null);
    try {
      const { user } = await apiPost<{ user: UserDTO }>("/auth/reset-password", { token, password: v.password });
      setUser(user);
      toast.success("Password updated. You're signed in.");
      router.replace(user.role === "customer" ? "/account" : "/admin");
    } catch (e) {
      if (e instanceof ApiError && e.errors?.password) setFieldError("password", { message: e.errors.password[0] });
      else setError(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <Field label="New password" htmlFor="password" error={formState.errors.password?.message}>
        <PasswordInput id="password" autoComplete="new-password" autoFocus aria-describedby="password-rules" {...register("password")} />
      </Field>
      <PasswordChecklist id="password-rules" password={password ?? ""} />
      <Field label="Confirm new password" htmlFor="confirm" error={formState.errors.confirm?.message}>
        <PasswordInput id="confirm" autoComplete="new-password" {...register("confirm")} />
      </Field>
      {error && (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-destructive" role="alert">
          {error}{" "}
          <Link href="/account/forgot-password" className="font-medium underline underline-offset-4">Request a new link</Link>
        </p>
      )}
      <Button size="lg" disabled={formState.isSubmitting}>
        {formState.isSubmitting && <LoaderCircle className="animate-spin" />} Save new password
      </Button>
    </form>
  );
}

function InvalidLink({ message }: { message: string }) {
  return (
    <div className="text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button className="mt-6" asChild>
        <Link href="/account/forgot-password">Request a new link</Link>
      </Button>
    </div>
  );
}
