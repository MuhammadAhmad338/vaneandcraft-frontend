"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { apiPost, errorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

export function NewsletterForm({ variant = "light", className }: { variant?: "light" | "dark"; className?: string }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await apiPost<{ message: string }>("/newsletter", { email });
      toast.success(r.message);
      setDone(true);
      setEmail("");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (done) return <p className={cn("text-sm", className)}>Thank you for subscribing.</p>;

  return (
    <form
      onSubmit={submit}
      className={cn(
        "flex items-center rounded-full border p-1 pl-4",
        variant === "dark" ? "border-white/20 bg-white/5" : "border-input bg-white",
        className,
      )}
    >
      <label htmlFor={`nl-${variant}`} className="sr-only">Email address</label>
      <input
        id={`nl-${variant}`}
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email address"
        className={cn("h-9 min-w-0 flex-1 bg-transparent text-sm outline-none", variant === "dark" ? "placeholder:text-white/40" : "placeholder:text-muted-foreground")}
      />
      <button
        type="submit"
        disabled={loading}
        aria-label="Subscribe"
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full transition",
          variant === "dark" ? "bg-white text-primary hover:bg-white/90" : "bg-primary text-primary-foreground hover:bg-primary/90",
        )}
      >
        {loading ? <LoaderCircle className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
      </button>
    </form>
  );
}
