import { PackageSearch } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/primitives";
import { getCategories, getFacets, getProducts } from "@/services/catalog";
import { Pagination } from "./pagination";
import { ProductFilterSidebar, ProductToolbar } from "./product-filters";
import { ProductGrid, ProductGridSkeleton } from "./product-grid";

const KEYS = ["q", "category", "minPrice", "maxPrice", "size", "inStock", "onSale", "newArrival", "featured", "sort", "page"] as const;

type SP = Promise<Record<string, string | string[] | undefined>>;

function pick(sp: Record<string, string | string[] | undefined>, fixedCategory?: string) {
  const out: Record<string, string | undefined> = {};
  for (const k of KEYS) {
    const v = sp[k];
    out[k] = Array.isArray(v) ? v[0] : v;
  }
  if (fixedCategory) out.category = fixedCategory;
  return out;
}

async function Results({ searchParams, fixedCategory, basePath }: { searchParams: SP; fixedCategory?: string; basePath: string }) {
  const query = pick(await searchParams, fixedCategory);
  const [data, categories, facets] = await Promise.all([getProducts({ ...query, limit: "12" }), getCategories(), getFacets()]);
  const filterProps = { categories, sizes: facets.sizes, maxPrice: facets.maxPrice, fixedCategory };
  const { category: _c, ...queryForLinks } = query;
  void _c;

  return (
    <div className="flex gap-12">
      <ProductFilterSidebar {...filterProps} />
      <div className="min-w-0 flex-1">
        <ProductToolbar {...filterProps} total={data.total} />
        <div className="mt-8">
          {data.items.length ? (
            <>
              <ProductGrid products={data.items} className="lg:grid-cols-3 xl:grid-cols-4" priorityCount={4} />
              <Pagination page={data.page} totalPages={data.totalPages} basePath={basePath} query={fixedCategory ? queryForLinks : query} />
            </>
          ) : !Object.entries(query).some(([k, v]) => v && k !== "category" && k !== "sort" && k !== "page") ? (
            <EmptyState
              icon={<PackageSearch />}
              title="New styles are on the way"
              description="We're adding our collection. Check back soon, or subscribe below to hear when it lands."
            />
          ) : (
            <EmptyState
              icon={<PackageSearch />}
              title="No shoes match these filters"
              description="Try removing a filter or searching for something else."
              action={
                <Button variant="outline" asChild>
                  <Link href={basePath}>Clear filters</Link>
                </Button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

function ListingSkeleton() {
  return (
    <div className="flex gap-12">
      <div className="hidden w-60 shrink-0 space-y-4 lg:block">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-5 w-full" />
        ))}
      </div>
      <div className="flex-1">
        <Skeleton className="h-12 w-full" />
        <ProductGridSkeleton count={6} className="mt-8 lg:grid-cols-3 xl:grid-cols-4" />
      </div>
    </div>
  );
}

export function ProductListing(props: { searchParams: SP; fixedCategory?: string; basePath: string }) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <Results {...props} />
    </Suspense>
  );
}
