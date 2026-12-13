"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { RequirePermission } from "@/components/admin/admin-shell";
import { ProductForm } from "@/components/admin/product-form";
import { PageHeader } from "@/components/admin/ui";

export default function NewProductPage() {
  return (
    <RequirePermission perm="products:write">
      <Link href="/admin/products" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Products</Link>
      <PageHeader title="Add product" />
      <ProductForm />
    </RequirePermission>
  );
}
