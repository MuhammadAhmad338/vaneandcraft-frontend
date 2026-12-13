"use client";

import type { ReviewDTO } from "@/types/api";
import { BadgeCheck, Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/primitives";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { apiPost, errorMessage } from "@/lib/api";
import { refreshStorefront } from "@/lib/storefront-refresh";
import { cn, formatDate } from "@/lib/utils";


export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("flex gap-0.5", className)} aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn("size-3.5", i <= Math.round(value) ? "fill-accent text-accent" : "text-border")} />
      ))}
    </div>
  );
}

export function ProductReviews({
  productId,
  productSlug,
  average,
  count,
  reviews,
  distribution,
}: {
  productId: string;
  productSlug: string;
  average: number;
  count: number;
  reviews: ReviewDTO[];
  distribution: { rating: number; count: number }[];
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await apiPost<{ message: string }>(`/products/${productId}/reviews`, { rating, title, comment });
      toast.success(r.message);
      setOpen(false);
      setTitle("");
      setComment("");
      // The review is live: clear the cached product page and re-render it so it shows now.
      await refreshStorefront();
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="reviews" className="grid gap-12 lg:grid-cols-[280px_1fr]">
      <div>
        <h2 className="font-display text-3xl">Reviews</h2>
        <div className="mt-4 flex items-end gap-3">
          <span className="font-display text-5xl">{count ? average.toFixed(1) : "–"}</span>
          <div className="pb-2">
            <Stars value={average} />
            <p className="mt-1 text-xs text-muted-foreground">{count} {count === 1 ? "review" : "reviews"}</p>
          </div>
        </div>
        <div className="mt-6 space-y-1.5">
          {distribution.map((d) => (
            <div key={d.rating} className="flex items-center gap-2 text-xs">
              <span className="w-3 tabular-nums">{d.rating}</span>
              <Star className="size-3 fill-accent text-accent" />
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-accent" style={{ width: `${count ? (d.count / count) * 100 : 0}%` }} />
              </div>
              <span className="w-5 text-right tabular-nums text-muted-foreground">{d.count}</span>
            </div>
          ))}
        </div>
        <div className="mt-6">
          {user ? (
            <Button variant="outline" className="w-full" onClick={() => setOpen((o) => !o)}>
              Write a review
            </Button>
          ) : (
            <Button variant="outline" className="w-full" asChild>
              <Link href={`/account/login?next=${encodeURIComponent(`/products/${productSlug}`)}`}>Sign in to review</Link>
            </Button>
          )}
        </div>
      </div>

      <div>
        {open && (
          <form onSubmit={submit} className="mb-10 grid gap-4 rounded-xl border bg-white p-6">
            <Field label="Your rating">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button key={i} type="button" onClick={() => setRating(i)} aria-label={`${i} stars`}>
                    <Star className={cn("size-6", i <= rating ? "fill-accent text-accent" : "text-border")} />
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Title" htmlFor="rv-title">
              <Input id="rv-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Sum it up" />
            </Field>
            <Field label="Review" htmlFor="rv-comment" required>
              <Textarea id="rv-comment" value={comment} onChange={(e) => setComment(e.target.value)} minLength={5} maxLength={2000} required placeholder="Fit, comfort, quality…" />
            </Field>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button disabled={busy}>Submit review</Button>
            </div>
          </form>
        )}
        {reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">No reviews yet. Be the first to share your thoughts.</p>
        ) : (
          <ul className="divide-y">
            {reviews.map((r) => (
              <li key={r._id} className="py-6 first:pt-0">
                <div className="flex items-center justify-between gap-4">
                  <Stars value={r.rating} />
                  <span className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</span>
                </div>
                {r.title && <p className="mt-2 font-medium">{r.title}</p>}
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/85">{r.comment}</p>
                <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  {r.name}
                  {r.isVerifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-success">
                      <BadgeCheck className="size-3.5" /> Verified purchase
                    </span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
