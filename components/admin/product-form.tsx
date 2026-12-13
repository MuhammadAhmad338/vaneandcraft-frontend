"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { CategoryDTO, ProductDTO } from "@/types/api";
import { LoaderCircle, Plus, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { refreshStorefront } from "@/lib/storefront-refresh";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/misc";
import { NativeSelect } from "@/components/ui/native-select";
import { Field } from "@/components/ui/primitives";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { useFetch } from "@/hooks/use-fetch";
import { ApiError, apiPost, apiPut } from "@/lib/api";
import { discountPercent, formatPKR } from "@/lib/utils";
import { ImageUploader } from "./image-uploader";
import { Panel } from "./ui";

const num = z.coerce.number<string | number>();

const schema = z
  .object({
    name: z.string().trim().min(2, "Required"),
    slug: z.string().trim().regex(/^[a-z0-9-]*$/, "Lowercase letters, numbers and dashes").optional(),
    sku: z.string().trim().min(2, "Required"),
    category: z.string().min(1, "Choose a category"),
    shortDescription: z.string().max(300).optional(),
    description: z.string().max(10000),
    material: z.string().max(200).optional(),
    price: num.pipe(z.number().min(0)),
    salePrice: z.union([z.literal(""), num.pipe(z.number().min(0))]).optional(),
    images: z.array(z.object({ url: z.string(), publicId: z.string().optional(), alt: z.string().optional() })),
    variants: z.array(z.object({ size: z.string().trim().min(1, "Size"), stock: num.pipe(z.number().int().min(0, "≥ 0")), sku: z.string().optional() })),
    attributes: z.array(z.object({ name: z.string().trim().min(1, "Name"), value: z.string().trim() })),
    isPublished: z.boolean(),
    isFeatured: z.boolean(),
    isNewArrival: z.boolean(),
  })
  .refine((v) => v.salePrice === "" || v.salePrice == null || Number(v.salePrice) < Number(v.price), { path: ["salePrice"], message: "Must be lower than the regular price" })
  .refine((v) => new Set(v.variants.map((x) => x.size)).size === v.variants.length, { path: ["variants"], message: "Each size can only appear once" });

type Values = z.input<typeof schema>;

const DEFAULT_SIZES = ["39", "40", "41", "42", "43", "44"];

export function ProductForm({ product }: { product?: ProductDTO }) {
  const router = useRouter();
  const { can, user } = useAuth();
  const { data: categories } = useFetch<CategoryDTO[]>("/categories?all=true");
  const priceLocked = user?.role === "inventory_manager";

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: product
      ? {
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          category: typeof product.category === "object" ? product.category._id : product.category,
          shortDescription: product.shortDescription ?? "",
          description: product.description,
          material: product.material ?? "",
          price: product.price,
          salePrice: product.salePrice ?? "",
          images: product.images,
          variants: product.variants.map((v) => ({ size: v.size, stock: v.stock, sku: v.sku ?? "" })),
          attributes: product.attributes,
          isPublished: product.isPublished,
          isFeatured: product.isFeatured,
          isNewArrival: product.isNewArrival,
        }
      : {
          name: "", slug: "", sku: "", category: "", shortDescription: "", description: "", material: "", price: "", salePrice: "",
          images: [], variants: DEFAULT_SIZES.map((size) => ({ size, stock: 0, sku: "" })), attributes: [],
          isPublished: true, isFeatured: false, isNewArrival: true,
        },
  });
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = form;
  const [watchedPrice, sale, watchedVariants, baseSku] = useWatch({ control, name: ["price", "salePrice", "variants", "sku"] });
  const variants = useFieldArray({ control, name: "variants" });
  const attributes = useFieldArray({ control, name: "attributes" });
  const price = Number(watchedPrice || 0);
  const pct = discountPercent({ price, salePrice: sale === "" || sale == null ? null : Number(sale) });
  const totalStock = (watchedVariants ?? []).reduce((s, v) => s + (Number(v.stock) || 0), 0);

  const onSubmit = handleSubmit(async (raw) => {
    const v = schema.parse(raw);
    const body = {
      ...v,
      slug: v.slug || undefined,
      salePrice: v.salePrice === "" || v.salePrice == null ? null : v.salePrice,
      variants: v.variants.map((x) => ({ ...x, sku: x.sku || undefined })),
    };
    try {
      const saved = product ? await apiPut<ProductDTO>(`/products/${product._id}`, body) : await apiPost<ProductDTO>("/products", body);
      await refreshStorefront();
      toast.success(product ? "Product updated" : "Product created");
      if (!product) router.replace(`/admin/products/${saved._id}`);
    } catch (e) {
      if (e instanceof ApiError && e.errors) for (const [k, m] of Object.entries(e.errors)) setError(k as keyof Values, { message: m[0] });
      toast.error(e instanceof Error ? e.message : "Save failed");
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <Panel className="grid gap-4 p-6">
          <Field label="Product name" htmlFor="name" error={errors.name?.message} required>
            <Input id="name" {...register("name")} placeholder="Premium Leather Formal Shoes" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="SKU" htmlFor="sku" error={errors.sku?.message} required>
              <Input id="sku" {...register("sku")} placeholder="VC-FRM-001" className="uppercase" />
            </Field>
            <Field label="URL slug" htmlFor="slug" error={errors.slug?.message} hint="Leave blank to generate from the name">
              <Input id="slug" {...register("slug")} placeholder="premium-leather-formal-shoes" />
            </Field>
          </div>
          <Field label="Short description" htmlFor="sd" hint="Shown near the price (max 300 characters)">
            <Textarea id="sd" rows={2} {...register("shortDescription")} />
          </Field>
          <Field label="Full description" htmlFor="desc" error={errors.description?.message}>
            <Textarea id="desc" rows={8} {...register("description")} />
          </Field>
        </Panel>

        <Panel className="p-6">
          <h2 className="mb-4 font-medium">Images</h2>
          <Controller control={control} name="images" render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />} />
        </Panel>

        <Panel className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-medium">Sizes & stock</h2>
              <p className="text-xs text-muted-foreground">Stock is tracked per size. Changes are logged in inventory history. Total: {totalStock} pairs</p>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={() => variants.append({ size: "", stock: 0, sku: "" })}><Plus /> Add size</Button>
          </div>
          {errors.variants?.root?.message || errors.variants?.message ? <p className="mb-2 text-xs text-destructive">{errors.variants?.root?.message ?? errors.variants?.message}</p> : null}
          <div className="grid grid-cols-[90px_110px_1fr_36px] gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <span>Size (EU)</span><span>Stock</span><span>Variant SKU (optional)</span><span />
          </div>
          <div className="mt-2 space-y-2">
            {variants.fields.map((f, i) => (
              <div key={f.id} className="grid grid-cols-[90px_110px_1fr_36px] gap-2">
                <Input {...register(`variants.${i}.size`)} aria-label="Size" aria-invalid={!!errors.variants?.[i]?.size} />
                <Input type="number" min={0} {...register(`variants.${i}.stock`)} aria-label="Stock" aria-invalid={!!errors.variants?.[i]?.stock} />
                <Input {...register(`variants.${i}.sku`)} aria-label="Variant SKU" placeholder={`${baseSku || "SKU"}-${watchedVariants?.[i]?.size || ""}`} />
                <Button type="button" variant="ghost" size="icon" onClick={() => variants.remove(i)} aria-label="Remove size"><Trash /></Button>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-medium">Specifications</h2>
            <Button type="button" size="sm" variant="outline" onClick={() => attributes.append({ name: "", value: "" })}><Plus /> Add attribute</Button>
          </div>
          <Field label="Material" htmlFor="material" className="mb-4">
            <Input id="material" {...register("material")} placeholder="Full-grain leather" />
          </Field>
          <div className="space-y-2">
            {attributes.fields.map((f, i) => (
              <div key={f.id} className="grid grid-cols-[1fr_2fr_36px] gap-2">
                <Input {...register(`attributes.${i}.name`)} placeholder="e.g. Sole" aria-label="Attribute name" />
                <Input {...register(`attributes.${i}.value`)} placeholder="e.g. Leather with rubber heel" aria-label="Attribute value" />
                <Button type="button" variant="ghost" size="icon" onClick={() => attributes.remove(i)} aria-label="Remove attribute"><Trash /></Button>
              </div>
            ))}
            {!attributes.fields.length && <p className="text-sm text-muted-foreground">No attributes yet (e.g. Upper, Lining, Sole, Construction).</p>}
          </div>
        </Panel>
      </div>

      <div className="space-y-6 xl:sticky xl:top-8 xl:self-start">
        <Panel className="space-y-4 p-6">
          <h2 className="font-medium">Status</h2>
          {(["isPublished", "isFeatured", "isNewArrival"] as const).map((k) => (
            <label key={k} className="flex items-center justify-between text-sm">
              {{ isPublished: "Published (visible in store)", isFeatured: "Featured product", isNewArrival: "Show as new arrival" }[k]}
              <Controller control={control} name={k} render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} disabled={k === "isPublished" && priceLocked} />} />
            </label>
          ))}
        </Panel>
        <Panel className="grid gap-4 p-6">
          <h2 className="font-medium">Pricing (PKR)</h2>
          {priceLocked && <p className="text-xs text-muted-foreground">Your role can’t change prices or publishing.</p>}
          <Field label="Regular price" htmlFor="price" error={errors.price?.message} required>
            <Input id="price" type="number" min={0} {...register("price")} disabled={priceLocked} />
          </Field>
          <Field label="Sale price" htmlFor="sale" error={errors.salePrice?.message} hint={pct > 0 ? `${pct}% off · customer pays ${formatPKR(Number(sale))}` : "Leave empty for no sale"}>
            <Input id="sale" type="number" min={0} {...register("salePrice")} disabled={priceLocked} />
          </Field>
        </Panel>
        <Panel className="grid gap-4 p-6">
          <h2 className="font-medium">Category</h2>
          <Field error={errors.category?.message}>
            <NativeSelect {...register("category")} aria-label="Category" defaultValue="">
              <option value="" disabled>Select category</option>
              {categories?.map((c) => <option key={c._id} value={c._id}>{c.name}{c.isActive ? "" : " (disabled)"}</option>)}
            </NativeSelect>
          </Field>
        </Panel>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || !can("products:write")}>
          {isSubmitting && <LoaderCircle className="animate-spin" />} {product ? "Save changes" : "Create product"}
        </Button>
      </div>
    </form>
  );
}
