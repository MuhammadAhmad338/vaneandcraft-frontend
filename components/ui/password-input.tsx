"use client";

import { Check, Eye, EyeOff, X } from "lucide-react";
import * as React from "react";
import { extraPasswordProblems, passwordRules } from "@/lib/password";
import { cn } from "@/lib/utils";
import { Input } from "./input";

/** Password field with a show/hide button. */
export function PasswordInput({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  const [visible, setVisible] = React.useState(false);
  return (
    <div className="relative">
      <Input type={visible ? "text" : "password"} className={cn("pr-11", className)} {...props} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

/** Live list of password requirements, ticked off as the user types. */
export function PasswordChecklist({ password, email, name, id }: { password: string; email?: string; name?: string; id?: string }) {
  const extra = password ? extraPasswordProblems(password, { email, name }) : [];
  return (
    <div id={id} className="rounded-md bg-secondary/60 px-3 py-2.5 text-xs" aria-live="polite">
      <p className="mb-1.5 font-medium text-foreground">Your password needs:</p>
      <ul className="grid gap-1 sm:grid-cols-2">
        {passwordRules.map((r) => {
          const ok = r.test(password);
          return (
            <li key={r.label} className={cn("flex items-center gap-1.5", ok ? "text-emerald-700" : "text-muted-foreground")}>
              {ok ? <Check className="size-3.5 shrink-0" /> : <X className="size-3.5 shrink-0 opacity-50" />}
              {r.label}
              <span className="sr-only">{ok ? "(done)" : "(missing)"}</span>
            </li>
          );
        })}
      </ul>
      {extra.map((m) => (
        <p key={m} className="mt-1.5 text-destructive">{m}</p>
      ))}
    </div>
  );
}
