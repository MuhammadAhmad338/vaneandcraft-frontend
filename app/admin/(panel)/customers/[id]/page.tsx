"use client";

import type { AddressDTO, OrderDTO, UserDTO } from "@/types/api";
import { ArrowLeft, Ban, CircleCheck } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { toast } from "sonner";
import { RequirePermission } from "@/components/admin/admin-shell";
import { PageHeader, Panel, StatCard } from "@/components/admin/ui";
import { PaymentBadge, StatusBadge } from "@/components/store/order-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton, TBody, TD, TH, THead, TR, Table } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/use-auth";
import { useFetch } from "@/hooks/use-fetch";
import { apiPatch, errorMessage } from "@/lib/api";
import { formatDate, formatPKR } from "@/lib/utils";

type Detail = UserDTO & { orders: OrderDTO[]; addresses: AddressDTO[]; totalSpent: number; completedOrders: number };

export default function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { can } = useAuth();
  const { data: c, reload } = useFetch<Detail>(`/customers/${id}`);
  if (!c) return <Skeleton className="h-96 w-full" />;

  const toggleBlock = async () => {
    if (!confirm(c.isBlocked ? "Unblock this customer?" : "Block this customer? They will be signed out and unable to log in.")) return;
    try {
      await apiPatch(`/customers/${c._id}/block`, { isBlocked: !c.isBlocked });
      toast.success(c.isBlocked ? "Customer unblocked" : "Customer blocked");
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <RequirePermission perm="customers:read">
      <Link href="/admin/customers" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Customers</Link>
      <PageHeader
        title={c.name}
        description={`${c.email}${c.phone ? ` · ${c.phone}` : ""} · joined ${formatDate(c.createdAt)}`}
        actions={can("customers:write") && <Button variant={c.isBlocked ? "outline" : "destructive"} onClick={toggleBlock}>{c.isBlocked ? <><CircleCheck /> Unblock</> : <><Ban /> Block account</>}</Button>}
      />
      {c.isBlocked && <Badge variant="danger" className="mb-4">This account is blocked</Badge>}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3">
        <StatCard label="Total spent" value={formatPKR(c.totalSpent)} hint="Excl. cancelled & returned" />
        <StatCard label="Orders" value={c.orders.length} />
        <StatCard label="Avg. order" value={formatPKR(c.completedOrders ? c.totalSpent / c.completedOrders : 0)} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Panel>
          <h2 className="p-5 pb-3 font-medium">Order history</h2>
          <Table>
            <THead><TR><TH>Order</TH><TH>Date</TH><TH>Status</TH><TH>Payment</TH><TH className="text-right">Total</TH></TR></THead>
            <TBody>
              {c.orders.map((o) => (
                <TR key={o._id}>
                  <TD><Link href={`/admin/orders/${o._id}`} className="font-medium hover:underline">#{o.orderNumber}</Link></TD>
                  <TD className="text-muted-foreground">{formatDate(o.createdAt)}</TD>
                  <TD><StatusBadge status={o.status} /></TD>
                  <TD><PaymentBadge status={o.paymentStatus} /></TD>
                  <TD className="text-right tabular-nums">{formatPKR(o.total)}</TD>
                </TR>
              ))}
              {!c.orders.length && <TR><TD colSpan={5} className="text-center text-muted-foreground">No orders yet</TD></TR>}
            </TBody>
          </Table>
        </Panel>
        <Panel className="p-5">
          <h2 className="mb-3 font-medium">Saved addresses</h2>
          {!c.addresses.length && <p className="text-sm text-muted-foreground">None saved.</p>}
          <ul className="space-y-3 text-sm">
            {c.addresses.map((a) => (
              <li key={a._id} className="rounded-md border p-3">
                <p className="font-medium">{a.label} {a.isDefault && <Badge className="ml-1">Default</Badge>}</p>
                <p>{a.fullName} · {a.phone}</p>
                <p className="text-muted-foreground">{a.address}, {a.city}, {a.province}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </RequirePermission>
  );
}
