import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductListing } from "@/components/store/product-listing";
import { Skeleton } from "@/components/ui/primitives";
import { getCategories } from "@/services/catalog";

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cat = (await getCategories()).find((c) => c.slug === slug);
  return cat
    ? { title: cat.name, description: cat.description, alternates: { canonical: `/category/${cat.slug}` }, openGraph: { url: `/category/${cat.slug}` } }
    : { title: "Category not found" };
}

async function CategoryHeader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = (await getCategories()).find((c) => c.slug === slug);
  if (!cat) notFound();
  return (
    <header className="mb-8">
      <p className="eyebrow">Category</p>
      <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">{cat.name}</h1>
      {cat.description && <p className="mt-3 max-w-xl text-muted-foreground">{cat.description}</p>}
    </header>
  );
}

async function CategoryBody({ params, searchParams }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  return <ProductListing searchParams={searchParams} fixedCategory={slug} basePath={`/category/${slug}`} />;
}

export default function CategoryPage(props: PageProps<"/category/[slug]">) {
  return (
    <div className="container-page py-10 md:py-14">
      <Suspense fallback={<Skeleton className="mb-8 h-24 w-80" />}>
        <CategoryHeader params={props.params} />
      </Suspense>
      <Suspense fallback={null}>
        <CategoryBody {...props} />
      </Suspense>
    </div>
  );
}
