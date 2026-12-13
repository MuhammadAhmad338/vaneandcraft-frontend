"use client";

import type { StoreSettingsDTO } from "@/types/api";
import { useState } from "react";
import { toast } from "sonner";
import { refreshStorefront } from "@/lib/storefront-refresh";
import { RequirePermission } from "@/components/admin/admin-shell";
import { ImageUploader } from "@/components/admin/image-uploader";
import { PageHeader, Panel } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/misc";
import { Field, Skeleton } from "@/components/ui/primitives";
import { Textarea } from "@/components/ui/textarea";
import { useFetch } from "@/hooks/use-fetch";
import { apiPut, errorMessage } from "@/lib/api";
import { formatPKR } from "@/lib/utils";

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <Panel className="grid gap-6 p-6 lg:grid-cols-[240px_1fr]">
      <div><h2 className="font-medium">{title}</h2>{description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}</div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </Panel>
  );
}

export default function SettingsPage() {
  const { data } = useFetch<StoreSettingsDTO>("/settings");
  const [draft, setS] = useState<StoreSettingsDTO | null>(null); // unsaved edits, over the loaded settings
  const [saving, setSaving] = useState(false);
  const s = draft ?? data;
  if (!s) return <Skeleton className="h-[600px] w-full" />;

  const set = <K extends keyof StoreSettingsDTO>(k: K, v: StoreSettingsDTO[K]) => setS({ ...s, [k]: v });

  const save = async () => {
    setSaving(true);
    try {
      const { currency: _c, onlinePaymentEnabled: _o, ...body } = s;
      void _c;
      void _o;
      const saved = await apiPut<StoreSettingsDTO>("/settings", { ...body, logo: s.logo ?? null });
      setS(saved);
      await refreshStorefront();
      toast.success("Settings saved. The storefront updates within a minute.");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <RequirePermission perm="settings:write">
      <PageHeader title="Store settings" actions={<Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>} />
      <div className="space-y-6">
        <Section title="Brand" description="Shown in the header, footer, invoices and emails.">
          <Field label="Store name" required><Input value={s.storeName} onChange={(e) => set("storeName", e.target.value)} /></Field>
          <Field label="Tagline"><Input value={s.tagline ?? ""} onChange={(e) => set("tagline", e.target.value)} /></Field>
          <Field label="Logo" hint="Optional. Without a logo the store name is shown as a wordmark." className="sm:col-span-2">
            <ImageUploader value={s.logo ? [s.logo] : []} onChange={(v) => set("logo", v[0])} folder="branding" max={1} />
          </Field>
        </Section>

        <Section title="Announcement bar" description="The thin strip above the navigation.">
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><Switch checked={s.announcement.enabled} onCheckedChange={(v) => set("announcement", { ...s.announcement, enabled: v })} /> Show announcement</label>
          <Field label="Text"><Input value={s.announcement.text} maxLength={200} onChange={(e) => set("announcement", { ...s.announcement, text: e.target.value })} /></Field>
          <Field label="Link" hint="Optional, e.g. /products?sale=true"><Input value={s.announcement.link ?? ""} onChange={(e) => set("announcement", { ...s.announcement, link: e.target.value })} /></Field>
        </Section>

        <Section title="Contact" description="Shown in the footer and on order pages.">
          <Field label="Email"><Input type="email" value={s.contactEmail ?? ""} onChange={(e) => set("contactEmail", e.target.value)} /></Field>
          <Field label="Phone"><Input value={s.contactPhone ?? ""} onChange={(e) => set("contactPhone", e.target.value)} /></Field>
          <Field label="WhatsApp number" hint="Digits with country code, e.g. 923001234567"><Input inputMode="numeric" value={s.whatsappNumber ?? ""} onChange={(e) => set("whatsappNumber", e.target.value.replace(/\D/g, ""))} /></Field>
          <Field label="Address"><Input value={s.address ?? ""} onChange={(e) => set("address", e.target.value)} /></Field>
        </Section>

        <Section title="Social media" description="Full URLs. Leave blank to hide an icon.">
          {(["instagram", "facebook", "tiktok", "youtube"] as const).map((k) => (
            <Field key={k} label={k[0].toUpperCase() + k.slice(1)}><Input type="url" placeholder="https://" value={s.social[k] ?? ""} onChange={(e) => set("social", { ...s.social, [k]: e.target.value })} /></Field>
          ))}
        </Section>

        <Section title="Shipping & tax" description="All amounts in Pakistani Rupees (PKR).">
          <Field label="Shipping fee (PKR)" hint={`Currently ${formatPKR(s.shippingFee)}`}><Input type="number" min={0} value={s.shippingFee} onChange={(e) => set("shippingFee", Number(e.target.value))} /></Field>
          <Field label="Free shipping threshold (PKR)" hint="0 = never free"><Input type="number" min={0} value={s.freeShippingThreshold} onChange={(e) => set("freeShippingThreshold", Number(e.target.value))} /></Field>
          <label className="flex items-center gap-2 self-end pb-2 text-sm"><Switch checked={s.taxEnabled} onCheckedChange={(v) => set("taxEnabled", v)} /> Charge sales tax at checkout</label>
          <Field label="Tax rate (%)" hint="Applied to the subtotal after discounts"><Input type="number" min={0} max={100} step="0.5" disabled={!s.taxEnabled} value={s.taxRate} onChange={(e) => set("taxRate", Number(e.target.value))} /></Field>
          <Field label="Currency"><Input value="PKR (Pakistani Rupee)" disabled /></Field>
          <Field label="Low-stock threshold" hint="Sizes at or below this count are flagged"><Input type="number" min={0} value={s.lowStockThreshold} onChange={(e) => set("lowStockThreshold", Number(e.target.value))} /></Field>
        </Section>

        <Section title="Policies" description="Shown on product pages, the policies pages and invoices.">
          <Field label="Delivery information" className="sm:col-span-2"><Textarea rows={3} value={s.deliveryInfo} onChange={(e) => set("deliveryInfo", e.target.value)} /></Field>
          <Field label="Return policy" className="sm:col-span-2"><Textarea rows={5} value={s.returnPolicy} onChange={(e) => set("returnPolicy", e.target.value)} /></Field>
          <Field label="Exchange policy" className="sm:col-span-2"><Textarea rows={5} value={s.exchangePolicy} onChange={(e) => set("exchangePolicy", e.target.value)} /></Field>
        </Section>
        <div className="flex justify-end"><Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button></div>
      </div>
    </RequirePermission>
  );
}
