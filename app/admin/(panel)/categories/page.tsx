"use client";

import type { CategoryDTO, ImageAsset } from "@/types/api";
import { Pencil, Plus, Trash } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { refreshStorefront } from "@/lib/storefront-refresh";
import { RequirePermission } from "@/components/admin/admin-shell";
import { ImageUploader } from "@/components/admin/image-uploader";
import { PageHeader, Panel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/misc";
import { Field, TBody, TD, TH, THead, TR, Table } from "@/components/ui/primitives";
import { Textarea } from "@/components/ui/textarea";
import { useFetch } from "@/hooks/use-fetch";
import { apiDelete, apiPost, apiPut, errorMessage } from "@/lib/api";

type Draft = { _id?: string; name: string; slug: string; description: string; image: ImageAsset[]; isActive: boolean; sortOrder: number };

export default function CategoriesPage() {
  const { data, reload } = useFetch<CategoryDTO[]>("/categories?all=true");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    const body = { name: draft.name, slug: draft.slug || undefined, description: draft.description, image: draft.image[0] ?? null, isActive: draft.isActive, sortOrder: draft.sortOrder };
    try {
      if (draft._id) await apiPut(`/categories/${draft._id}`, body);
      else await apiPost("/categories", body);
      await refreshStorefront();
      toast.success("Category saved");
      setDraft(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (c: CategoryDTO) => {
    await apiPut(`/categories/${c._id}`, { isActive: !c.isActive }).catch((e) => toast.error(errorMessage(e)));
    await refreshStorefront();
    reload();
  };

  return (
    <RequirePermission perm="categories:write">
      <PageHeader
        title="Categories"
        description="Categories appear in the store navigation and filters."
        actions={<Button onClick={() => setDraft({ name: "", slug: "", description: "", image: [], isActive: true, sortOrder: data?.length ?? 0 })}><Plus /> Add category</Button>}
      />
      <Panel>
        <Table>
          <THead><TR><TH>Category</TH><TH>Slug</TH><TH>Products</TH><TH>Order</TH><TH>Enabled</TH><TH className="text-right">Actions</TH></TR></THead>
          <TBody>
            {data?.map((c) => (
              <TR key={c._id}>
                <TD>
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 overflow-hidden rounded-md bg-muted">{c.image?.url && <Image src={c.image.url} alt="" fill sizes="48px" className="object-cover" />}</div>
                    <div><p className="font-medium">{c.name}</p><p className="line-clamp-1 max-w-xs text-xs text-muted-foreground">{c.description}</p></div>
                  </div>
                </TD>
                <TD className="font-mono text-xs">/category/{c.slug}</TD>
                <TD>{c.productCount}</TD>
                <TD>{c.sortOrder}</TD>
                <TD><Switch checked={c.isActive} onCheckedChange={() => toggle(c)} aria-label="Enabled" /> {!c.isActive && <Badge variant="outline" className="ml-2">Hidden</Badge>}</TD>
                <TD>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon-sm" aria-label="Edit" onClick={() => setDraft({ _id: c._id, name: c.name, slug: c.slug, description: c.description ?? "", image: c.image?.url ? [c.image] : [], isActive: c.isActive, sortOrder: c.sortOrder })}><Pencil /></Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Delete"
                      onClick={async () => {
                        if (!confirm(`Delete "${c.name}"?`)) return;
                        try {
                          await apiDelete(`/categories/${c._id}`);
                          await refreshStorefront();
                          reload();
                        } catch (e) {
                          toast.error(errorMessage(e));
                        }
                      }}
                    >
                      <Trash />
                    </Button>
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Panel>

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{draft?._id ? "Edit category" : "New category"}</DialogTitle>
            <DialogDescription>Name, URL slug, description and image.</DialogDescription>
          </DialogHeader>
          {draft && (
            <div className="grid gap-4">
              <Field label="Name" htmlFor="cname" required><Input id="cname" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
              <Field label="Slug" htmlFor="cslug" hint="Leave blank to generate from the name"><Input id="cslug" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value.toLowerCase() })} /></Field>
              <Field label="Description" htmlFor="cdesc"><Textarea id="cdesc" rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></Field>
              <Field label="Image"><ImageUploader value={draft.image} onChange={(image) => setDraft({ ...draft, image })} folder="categories" max={1} /></Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Sort order" htmlFor="csort"><Input id="csort" type="number" value={draft.sortOrder} onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })} /></Field>
                <label className="flex items-center gap-2 self-end pb-2 text-sm"><Switch checked={draft.isActive} onCheckedChange={(v) => setDraft({ ...draft, isActive: v })} /> Enabled</label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDraft(null)}>Cancel</Button>
            <Button onClick={save} disabled={saving || !draft?.name}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </RequirePermission>
  );
}
