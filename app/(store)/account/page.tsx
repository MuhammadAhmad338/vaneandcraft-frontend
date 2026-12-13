"use client";

import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/use-auth";
import { apiPatch, errorMessage } from "@/lib/api";
import type { UserDTO } from "@/types/api";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [busy, setBusy] = useState(false);
  if (!user) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await apiPatch<{ user: UserDTO }>("/account/profile", { name, phone });
      setUser(r.user);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="max-w-xl">
      <h2 className="text-lg font-medium">Profile</h2>
      <form onSubmit={save} className="mt-6 grid gap-4 rounded-xl border bg-white p-6">
        <Field label="Full name" htmlFor="name">
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
        </Field>
        <Field label="Email" htmlFor="email" hint="Contact us to change your email address">
          <Input id="email" value={user.email} disabled />
        </Field>
        <Field label="Mobile number" htmlFor="phone">
          <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0300 1234567" />
        </Field>
        <div>
          <Button disabled={busy}>{busy && <LoaderCircle className="animate-spin" />}Save changes</Button>
        </div>
      </form>
    </section>
  );
}
