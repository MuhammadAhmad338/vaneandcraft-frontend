"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { AddressDTO } from "@/types/api";
import { MapPin, Pencil, Plus, Trash } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/misc";
import { NativeSelect } from "@/components/ui/native-select";
import { EmptyState, Field, Skeleton } from "@/components/ui/primitives";
import { Textarea } from "@/components/ui/textarea";
import { api, apiDelete, apiPost, apiPut, errorMessage } from "@/lib/api";
import { PROVINCES } from "@/lib/constants";
import { addressSchema, type AddressValues } from "@/lib/validators";

export default function AddressesPage() {
  const [list, setList] = useState<AddressDTO[] | null>(null);
  const [editing, setEditing] = useState<AddressDTO | "new" | null>(null);
  const load = () => api<AddressDTO[]>("/account/addresses").then(setList);
  useEffect(() => {
    load();
  }, []);

  const form = useForm<AddressValues>({ resolver: zodResolver(addressSchema) });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting }, control, setValue } = form;
  const isDefault = useWatch({ control, name: "isDefault" });

  const open = (a: AddressDTO | "new") => {
    reset(a === "new" ? { label: "Home", fullName: "", phone: "", city: "", address: "", postalCode: "", isDefault: !list?.length } : { ...a, province: a.province as AddressValues["province"], postalCode: a.postalCode ?? "" });
    setEditing(a);
  };

  const onSubmit = handleSubmit(async (v) => {
    try {
      if (editing === "new") await apiPost("/account/addresses", v);
      else if (editing) await apiPut(`/account/addresses/${editing._id}`, v);
      toast.success("Address saved");
      setEditing(null);
      load();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  });

  if (!list) return <Skeleton className="h-64 w-full" />;
  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">Saved addresses</h2>
        <Button size="sm" onClick={() => open("new")}><Plus /> Add address</Button>
      </div>
      {list.length === 0 ? (
        <EmptyState icon={<MapPin />} title="No saved addresses" description="Save an address for faster checkout." />
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {list.map((a) => (
            <li key={a._id} className="rounded-xl border bg-white p-5 text-sm">
              <div className="flex items-center justify-between">
                <p className="font-medium">{a.label || "Address"}</p>
                {a.isDefault && <Badge>Default</Badge>}
              </div>
              <p className="mt-2">{a.fullName} · {a.phone}</p>
              <p className="text-muted-foreground">{a.address}</p>
              <p className="text-muted-foreground">{a.city}, {a.province} {a.postalCode}</p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => open(a)}><Pencil /> Edit</Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    if (!confirm("Delete this address?")) return;
                    await apiDelete(`/account/addresses/${a._id}`).catch((e) => toast.error(errorMessage(e)));
                    load();
                  }}
                >
                  <Trash /> Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Add address" : "Edit address"}</DialogTitle>
            <DialogDescription>Used to prefill checkout.</DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
            <Field label="Label" htmlFor="label"><Input id="label" placeholder="Home, Office…" {...register("label")} /></Field>
            <Field label="Recipient name" htmlFor="fullName" error={errors.fullName?.message}><Input id="fullName" {...register("fullName")} /></Field>
            <Field label="Mobile" htmlFor="aphone" error={errors.phone?.message}><Input id="aphone" type="tel" {...register("phone")} /></Field>
            <Field label="Province" htmlFor="province" error={errors.province?.message}>
              <NativeSelect id="province" defaultValue="" {...register("province")}>
                <option value="" disabled>Select</option>
                {PROVINCES.map((p) => <option key={p}>{p}</option>)}
              </NativeSelect>
            </Field>
            <Field label="City" htmlFor="acity" error={errors.city?.message}><Input id="acity" {...register("city")} /></Field>
            <Field label="Postal code" htmlFor="apostal" error={errors.postalCode?.message}><Input id="apostal" maxLength={5} {...register("postalCode")} /></Field>
            <Field label="Complete address" htmlFor="aaddress" error={errors.address?.message} className="sm:col-span-2"><Textarea id="aaddress" rows={3} {...register("address")} /></Field>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <Checkbox checked={!!isDefault} onCheckedChange={(c) => setValue("isDefault", !!c)} /> Set as default
            </label>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
              <Button disabled={isSubmitting}>Save address</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
