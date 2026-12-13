"use client";

import type { OrderDTO, Paginated } from "@/types/api";
import { Download, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { RequirePermission } from "@/components/admin/admin-shell";
import { PageHeader, Pager, Panel, SearchInput } from "@/components/admin/ui";
import { PaymentBadge, StatusBadge } from "@/components/store/order-status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { EmptyState, TBody, TD, TH, THead, TR, Table } from "@/components/ui/primitives";
import { useFetch } from "@/hooks/use-fetch";
import { ORDER_STATUSES } from "@/lib/constants";
import { buildQuery, formatDateTime, formatPKR, titleCase } from "@/lib/utils";

function OrdersTable() {
  const sp = useSearchParams();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(sp.get("status") ?? "");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const filters = { q, status, paymentStatus, paymentMethod, from, to };
  const { data, loading } = useFetch<Paginated<OrderDTO>>(`/orders${buildQuery({ ...filters, page, limit: 20 })}`);
  const reset = () => setPage(1);

  return (
    <>
      <PageHeader
        title="Orders"
        description="Search by order number, phone, name or email."
        actions={
          <Button variant="outline" asChild>
            <a href={`/api/orders/export${buildQuery(filters)}`} download>
              <Download /> Export CSV
            </a>
          </Button>
        }
      />
      <Panel>
        <div className="flex flex-wrap items-center gap-2 border-b p-4">
          <SearchInput value={q} onChange={(v) => { setQ(v); reset(); }} placeholder="VC100123 or 0300…" />
          <NativeSelect value={status} onChange={(e) => { setStatus(e.target.value); reset(); }} className="w-36" aria-label="Status">
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
          </NativeSelect>
          <NativeSelect value={paymentStatus} onChange={(e) => { setPaymentStatus(e.target.value); reset(); }} className="w-36" aria-label="Payment status">
            <option value="">Any payment</option>
            {["unpaid", "pending", "paid", "failed", "refunded"].map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
          </NativeSelect>
          <NativeSelect value={paymentMethod} onChange={(e) => { setPaymentMethod(e.target.value); reset(); }} className="w-36" aria-label="Payment method">
            <option value="">Any method</option><option value="cod">COD</option><option value="safepay">Safepay</option>
          </NativeSelect>
          <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); reset(); }} className="w-38" aria-label="From date" />
          <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); reset(); }} className="w-38" aria-label="To date" />
        </div>
        {data && !data.items.length ? (
          <EmptyState icon={<ShoppingBag />} title="No orders match" />
        ) : (
          <Table className={loading ? "opacity-60" : ""}>
            <THead><TR><TH>Order</TH><TH>Date</TH><TH>Customer</TH><TH>City</TH><TH>Items</TH><TH>Status</TH><TH>Payment</TH><TH className="text-right">Total</TH></TR></THead>
            <TBody>
              {data?.items.map((o) => (
                <TR key={o._id}>
                  <TD><Link href={`/admin/orders/${o._id}`} className="font-medium hover:underline">#{o.orderNumber}</Link></TD>
                  <TD className="whitespace-nowrap text-xs text-muted-foreground">{formatDateTime(o.createdAt)}</TD>
                  <TD><p>{o.customer.fullName}</p><p className="text-xs text-muted-foreground">{o.customer.phone}</p></TD>
                  <TD>{o.shippingAddress.city}</TD>
                  <TD>{o.items.reduce((s, i) => s + i.quantity, 0)}</TD>
                  <TD><StatusBadge status={o.status} /></TD>
                  <TD><div className="flex flex-col items-start gap-1"><span className="text-xs uppercase text-muted-foreground">{o.paymentMethod}</span><PaymentBadge status={o.paymentStatus} /></div></TD>
                  <TD className="text-right tabular-nums">{formatPKR(o.total)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
        {data && <Pager page={data.page} totalPages={data.totalPages} total={data.total} onPage={setPage} />}
      </Panel>
    </>
  );
}

export default function AdminOrdersPage() {
  return (
    <RequirePermission perm="orders:read">
      <Suspense>
        <OrdersTable />
      </Suspense>
    </RequirePermission>
  );
}
