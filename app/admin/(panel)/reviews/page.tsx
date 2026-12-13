"use client";

import type { Paginated, ReviewDTO, ReviewStatus } from "@/types/api";
import { BadgeCheck, Eye, EyeOff, MessageSquare, Star, Trash } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { refreshStorefront } from "@/lib/storefront-refresh";
import { RequirePermission } from "@/components/admin/admin-shell";
import { PageHeader, Pager, Panel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { EmptyState } from "@/components/ui/primitives";
import { useFetch } from "@/hooks/use-fetch";
import { apiDelete, apiPatch, errorMessage } from "@/lib/api";
import { buildQuery, cn, formatDate } from "@/lib/utils";

const STATUS_BADGE: Record<ReviewStatus, "warning" | "success" | "danger"> = { pending: "warning", approved: "success", rejected: "danger" };
const STATUS_LABEL: Record<ReviewStatus, string> = { pending: "Pending", approved: "Visible", rejected: "Hidden" };

export default function ReviewsPage() {
  const [status, setStatus] = useState("");
  const [rating, setRating] = useState("");
  const [page, setPage] = useState(1);
  const { data, reload, loading } = useFetch<Paginated<ReviewDTO>>(`/reviews${buildQuery({ status, rating, page })}`);

  const act = async (r: ReviewDTO, next: ReviewStatus | "delete") => {
    if (next === "delete" && !confirm("Delete this review permanently?")) return;
    try {
      if (next === "delete") await apiDelete(`/reviews/${r._id}`);
      else await apiPatch(`/reviews/${r._id}`, { status: next });
      await refreshStorefront();
      toast.success(next === "delete" ? "Review deleted" : next === "rejected" ? "Review hidden" : "Review visible");
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <RequirePermission perm="reviews:moderate">
      <PageHeader title="Reviews" description="Reviews go live as soon as customers post them. Hide abusive or spam reviews here; hidden reviews leave the product page and its rating." />
      <Panel>
        <div className="flex flex-wrap gap-2 border-b p-4">
          <NativeSelect value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-40" aria-label="Status">
            <option value="">All reviews</option><option value="approved">Visible</option><option value="rejected">Hidden</option>
          </NativeSelect>
          <NativeSelect value={rating} onChange={(e) => { setRating(e.target.value); setPage(1); }} className="w-36" aria-label="Rating">
            <option value="">Any rating</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
          </NativeSelect>
        </div>
        {data && !data.items.length ? <EmptyState icon={<MessageSquare />} title="No reviews yet" /> : (
          <ul className={cn("divide-y", loading && "opacity-60")}>
            {data?.items.map((r) => (
              <li key={r._id} className="flex flex-col gap-3 p-5 md:flex-row md:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="flex" aria-label={`${r.rating} out of 5`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={cn("size-4", i <= r.rating ? "fill-amber-400 text-amber-400" : "text-border")} />)}</span>
                    <Badge variant={STATUS_BADGE[r.status]}>{STATUS_LABEL[r.status]}</Badge>
                    {r.isVerifiedPurchase && <Badge variant="outline"><BadgeCheck className="mr-1 size-3" />Verified purchase</Badge>}
                  </div>
                  {r.title && <p className="mt-2 font-medium">{r.title}</p>}
                  <p className="mt-1 text-sm whitespace-pre-line">{r.comment}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {r.name} · {formatDate(r.createdAt)} · {typeof r.product === "object" && r.product ? <Link href={`/products/${r.product.slug}`} target="_blank" className="underline">{r.product.name}</Link> : "Deleted product"}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {r.status !== "approved" && <Button size="sm" onClick={() => act(r, "approved")}><Eye /> Show</Button>}
                  {r.status !== "rejected" && <Button size="sm" variant="outline" onClick={() => act(r, "rejected")}><EyeOff /> Hide</Button>}
                  <Button size="icon-sm" variant="ghost" aria-label="Delete review" onClick={() => act(r, "delete")}><Trash /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {data && <Pager page={data.page} totalPages={data.totalPages} total={data.total} onPage={setPage} />}
      </Panel>
    </RequirePermission>
  );
}
