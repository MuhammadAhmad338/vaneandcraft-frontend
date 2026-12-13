"use client";

import type { ProductDTO } from "@/types/api";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { RequirePermission } from "@/components/admin/admin-shell";
import { ProductForm } from "@/components/admin/product-form";
import { PageHeader } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/primitives";
import { useFetch } from "@/hooks/use-fetch";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, error } = useFetch<ProductDTO>(`/products/id/${id}`);
  return (
    <RequirePermission perm="products:read">
      <Link href="/admin/products" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Products</Link>
      {error ? (
        <p className="text-destructive">{error}</p>
      ) : !data ? (
        <Skeleton className="h-[600px] w-full" />
      ) : (
        <>
          <PageHeader
            title={data.name}
            description={`SKU ${data.sku}`}
            actions={data.isPublished && <Button variant="outline" asChild><Link href={`/products/${data.slug}`} target="_blank"><ExternalLink /> View in store</Link></Button>}
          />
          <ProductForm key={data.updatedAt} product={data} />
        </>
      )}
    </RequirePermission>
  );
}
