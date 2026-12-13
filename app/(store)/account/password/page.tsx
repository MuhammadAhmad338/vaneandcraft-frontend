"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { PasswordChecklist, PasswordInput } from "@/components/ui/password-input";
import { Field } from "@/components/ui/primitives";
import { ApiError, apiPost } from "@/lib/api";
import { passwordSchema } from "@/lib/validators";

export default function PasswordPage() {
  const { register, handleSubmit, reset, setError, control, formState: { errors, isSubmitting } } = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirm: "" },
  });
  const newPassword = useWatch({ control, name: "newPassword" });
  const onSubmit = handleSubmit(async (v) => {
    try {
      await apiPost("/account/password", { currentPassword: v.currentPassword, newPassword: v.newPassword });
      toast.success("Password changed. Other devices have been signed out.");
      reset();
    } catch (e) {
      if (e instanceof ApiError && e.errors?.currentPassword) setError("currentPassword", { message: e.message });
      else if (e instanceof ApiError && e.errors?.newPassword) setError("newPassword", { message: e.errors.newPassword[0] });
      else toast.error(e instanceof Error ? e.message : "Failed");
    }
  });
  return (
    <section className="max-w-xl">
      <h2 className="text-lg font-medium">Change password</h2>
      <form onSubmit={onSubmit} noValidate className="mt-6 grid gap-4 rounded-xl border bg-white p-6">
        <Field label="Current password" htmlFor="cp" error={errors.currentPassword?.message}><PasswordInput id="cp" autoComplete="current-password" {...register("currentPassword")} /></Field>
        <Field label="New password" htmlFor="np" error={errors.newPassword?.message}><PasswordInput id="np" autoComplete="new-password" aria-describedby="np-rules" {...register("newPassword")} /></Field>
        <PasswordChecklist id="np-rules" password={newPassword ?? ""} />
        <Field label="Confirm new password" htmlFor="cf" error={errors.confirm?.message}><PasswordInput id="cf" autoComplete="new-password" {...register("confirm")} /></Field>
        <div><Button disabled={isSubmitting}>{isSubmitting && <LoaderCircle className="animate-spin" />}Update password</Button></div>
      </form>
    </section>
  );
}
