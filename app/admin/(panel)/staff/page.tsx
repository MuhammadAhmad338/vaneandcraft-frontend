"use client";

import type { Role, UserDTO } from "@/types/api";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { RequirePermission } from "@/components/admin/admin-shell";
import { PageHeader, Panel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PasswordChecklist, PasswordInput } from "@/components/ui/password-input";
import { NativeSelect } from "@/components/ui/native-select";
import { Field, TBody, TD, TH, THead, TR, Table } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/use-auth";
import { useFetch } from "@/hooks/use-fetch";
import { apiPatch, apiPost, errorMessage } from "@/lib/api";
import { ROLE_LABELS } from "@/lib/constants";
import { passwordError } from "@/lib/password";
import { formatDate } from "@/lib/utils";

const ROLES: { value: Role; help: string }[] = [
  { value: "super_admin", help: "Everything, including managing staff." },
  { value: "admin", help: "Everything except staff accounts." },
  { value: "order_manager", help: "Orders, payments and customers. Products read-only." },
  { value: "inventory_manager", help: "Products, categories and stock." },
];

export default function StaffPage() {
  const { user } = useAuth();
  const { data, reload } = useFetch<UserDTO[]>("/admin/staff");
  const [form, setForm] = useState<{ name: string; email: string; password: string; role: Role } | null>(null);
  const [saving, setSaving] = useState(false);

  const update = async (u: UserDTO, body: { role?: Role; isBlocked?: boolean }) => {
    try {
      await apiPatch(`/admin/staff/${u._id}`, body);
      toast.success("Staff member updated");
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const create = async () => {
    if (!form) return;
    setSaving(true);
    try {
      await apiPost("/admin/staff", form);
      toast.success(`${form.name} can now sign in at /admin/login`);
      setForm(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <RequirePermission perm="staff:manage">
      <PageHeader title="Staff & roles" description="Who can sign in to this dashboard, and what they can do." actions={<Button onClick={() => setForm({ name: "", email: "", password: "", role: "order_manager" })}><Plus /> Add staff</Button>} />
      <Panel className="mb-6">
        <Table>
          <THead><TR><TH>Name</TH><TH>Role</TH><TH>Added</TH><TH>Access</TH></TR></THead>
          <TBody>
            {data?.map((u) => {
              const self = u._id === user?._id;
              return (
                <TR key={u._id}>
                  <TD><p className="font-medium">{u.name} {self && <span className="text-xs text-muted-foreground">(you)</span>}</p><p className="text-xs text-muted-foreground">{u.email}</p></TD>
                  <TD>
                    <NativeSelect value={u.role} disabled={self} onChange={(e) => update(u, { role: e.target.value as Role })} className="w-48" aria-label={`Role for ${u.name}`}>
                      {ROLES.map((r) => <option key={r.value} value={r.value}>{ROLE_LABELS[r.value]}</option>)}
                    </NativeSelect>
                  </TD>
                  <TD className="text-muted-foreground">{formatDate(u.createdAt)}</TD>
                  <TD>
                    {u.isBlocked ? <Badge variant="danger" className="mr-2">Blocked</Badge> : <Badge variant="success" className="mr-2">Active</Badge>}
                    {!self && <Button size="sm" variant="ghost" onClick={() => update(u, { isBlocked: !u.isBlocked })}>{u.isBlocked ? "Restore" : "Block"}</Button>}
                  </TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      </Panel>
      <Panel className="p-5">
        <h2 className="mb-3 font-medium">Roles</h2>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          {ROLES.map((r) => <div key={r.value}><dt className="font-medium">{ROLE_LABELS[r.value]}</dt><dd className="text-muted-foreground">{r.help}</dd></div>)}
        </dl>
      </Panel>
      <Dialog open={!!form} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add staff member</DialogTitle><DialogDescription>Share the password with them privately. Changing a role signs them out.</DialogDescription></DialogHeader>
          {form && (
            <div className="grid gap-4">
              <Field label="Full name" required><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Email" required><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
              <Field label="Temporary password" required>
                <PasswordInput autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </Field>
              <PasswordChecklist password={form.password} email={form.email} name={form.name} />
              <Field label="Role" hint={ROLES.find((r) => r.value === form.role)?.help}>
                <NativeSelect value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>{ROLES.map((r) => <option key={r.value} value={r.value}>{ROLE_LABELS[r.value]}</option>)}</NativeSelect>
              </Field>
            </div>
          )}
          <DialogFooter><Button variant="ghost" onClick={() => setForm(null)}>Cancel</Button><Button onClick={create} disabled={saving || !form?.name || !form?.email || !!passwordError(form?.password ?? "", { email: form?.email, name: form?.name })}>Add staff</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </RequirePermission>
  );
}
