"use client";

import type { CategoryDTO, Paginated, ProductDTO } from "@/types/api";
import { Eye, EyeOff, Package, Pencil, Plus, Star, Trash } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { refreshStorefront } from "@/lib/storefront-refresh";
import { RequirePermission } from "@/components/admin/admin-shell";
import { PageHeader, Pager, Panel, SearchInput } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { EmptyState, TBody, TD, TH, THead, TR, Table } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/use-auth";
import { useFetch } from "@/hooks/use-fetch";
import { apiDelete, apiPut, errorMessage } from "@/lib/api";
import { buildQuery, formatPKR } from "@/lib/utils";

export default function AdminProductsPage() {
  const { can } = useAuth();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("all");
  const [page, setPage] = useState(1);
  const { data: cats } = useFetch<CategoryDTO[]>("/categories?all=true");
  const { data, reload, loading } = useFetch<Paginated<ProductDTO>>(`/products${buildQuery({ q, status, category, stock, page, limit: 20 })}`);

  const togglePublish = async (p: ProductDTO) => {
    try {
      await apiPut(`/products/${p._id}`, { isPublished: !p.isPublished });
      await refreshStorefront();
      toast.success(p.isPublished ? "Unpublished" : "Published");
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };
  const remove = async (p: ProductDTO) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone. Past orders keep their snapshot.`)) return;
    try {
      await apiDelete(`/products/${p._id}`);
      await refreshStorefront();
      toast.success("Product deleted");
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <RequirePermission perm="products:read">
      <PageHeader
        title="Products"
        description="Manage your catalog, prices and per-size stock."
        actions={can("products:write") && <Button asChild><Link href="/admin/products/new"><Plus /> Add product</Link></Button>}
      />
      <Panel>
        <div className="flex flex-wrap gap-2 border-b p-4">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search name or SKU" />
          <NativeSelect value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-36" aria-label="Status">
            <option value="all">All statuses</option><option value="published">Published</option><option value="draft">Drafts</option>
          </NativeSelect>
          <NativeSelect value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="w-48" aria-label="Category">
            <option value="">All categories</option>
            {cats?.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
          </NativeSelect>
          <NativeSelect value={stock} onChange={(e) => { setStock(e.target.value); setPage(1); }} className="w-40" aria-label="Stock">
            <option value="all">Any stock</option><option value="low">Low stock</option><option value="out">Has sold-out size</option>
          </NativeSelect>
        </div>
        {data && data.items.length === 0 ? (
          <EmptyState icon={<Package />} title="No products found" />
        ) : (
          <Table className={loading ? "opacity-60" : ""}>
            <THead><TR><TH>Product</TH><TH>Category</TH><TH>Price</TH><TH>Stock by size</TH><TH>Status</TH><TH className="text-right">Actions</TH></TR></THead>
            <TBody>
              {data?.items.map((p) => (
                <TR key={p._id}>
                  <TD>
                    <div className="flex items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">{p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="48px" className="object-cover" />}</div>
                      <div>
                        <Link href={`/admin/products/${p._id}`} className="font-medium hover:underline">{p.name}</Link>
                        <p className="text-xs text-muted-foreground">{p.sku}</p>
                      </div>
                    </div>
                  </TD>
                  <TD className="text-muted-foreground">{typeof p.category === "object" ? p.category.name : ""}</TD>
                  <TD className="tabular-nums">
                    {p.salePrice && p.salePrice < p.price ? (<><span className="text-destructive">{formatPKR(p.salePrice)}</span><br /><span className="text-xs text-muted-foreground line-through">{formatPKR(p.price)}</span></>) : formatPKR(p.price)}
                  </TD>
                  <TD>
                    <div className="flex max-w-56 flex-wrap gap-1">
                      {p.variants.map((v) => (
                        <span key={v.size} className={`rounded px-1.5 py-0.5 text-[11px] tabular-nums ring-1 ring-inset ${v.stock === 0 ? "bg-rose-50 text-rose-700 ring-rose-200" : v.stock <= 5 ? "bg-amber-50 text-amber-800 ring-amber-200" : "bg-secondary ring-border"}`}>
                          {v.size}: {v.stock}
                        </span>
                      ))}
                    </div>
                  </TD>
                  <TD>
                    <div className="flex flex-wrap gap-1">
                      {p.isPublished ? <Badge variant="success">Published</Badge> : <Badge variant="outline">Draft</Badge>}
                      {p.isFeatured && <Badge variant="secondary"><Star className="size-3" />Featured</Badge>}
                    </div>
                  </TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      {can("products:write") && <Button variant="ghost" size="icon-sm" onClick={() => togglePublish(p)} aria-label={p.isPublished ? "Unpublish" : "Publish"} title={p.isPublished ? "Unpublish" : "Publish"}>{p.isPublished ? <EyeOff /> : <Eye />}</Button>}
                      <Button variant="ghost" size="icon-sm" asChild aria-label="Edit"><Link href={`/admin/products/${p._id}`}><Pencil /></Link></Button>
                      {can("products:delete") && <Button variant="ghost" size="icon-sm" onClick={() => remove(p)} aria-label="Delete"><Trash /></Button>}
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
        {data && <Pager page={data.page} totalPages={data.totalPages} total={data.total} onPage={setPage} />}
      </Panel>
    </RequirePermission>
  );
}
