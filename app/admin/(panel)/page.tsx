"use client";

import type { DashboardStats } from "@/types/api";
import { Ban, Banknote, Boxes, CircleCheck, Clock, Package, ShoppingBag, TriangleExclamationPoint, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { OrdersChart, RevenueChart } from "@/components/admin/charts";
import { PageHeader, Panel, StatCard } from "@/components/admin/ui";
import { RequirePermission } from "@/components/admin/admin-shell";
import { PaymentBadge, StatusBadge } from "@/components/store/order-status";
import { Input } from "@/components/ui/input";
import { Skeleton, TBody, TD, TH, THead, TR, Table } from "@/components/ui/primitives";
import { useFetch } from "@/hooks/use-fetch";
import { cn, formatDate, formatPKR, titleCase } from "@/lib/utils";

const RANGES = [
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "year", label: "This year" },
  { value: "custom", label: "Custom" },
];

export default function DashboardPage() {
  const [range, setRange] = useState("30d");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const path = range === "custom" ? (from && to ? `/admin/dashboard?range=custom&from=${from}&to=${to}` : null) : `/admin/dashboard?range=${range}`;
  const { data, loading, error } = useFetch<DashboardStats>(path);

  return (
    <RequirePermission perm="dashboard:view">
      <PageHeader title="Dashboard" description="Live figures from your store database." />
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg border bg-white p-1">
          {RANGES.map((r) => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className={cn("rounded-md px-3 py-1.5 text-sm transition", range === r.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {r.label}
            </button>
          ))}
        </div>
        {range === "custom" && (
          <div className="flex items-center gap-2">
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9 w-40" aria-label="From date" />
            <span className="text-muted-foreground">to</span>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-9 w-40" aria-label="To date" />
          </div>
        )}
        {loading && <span className="text-xs text-muted-foreground">Updating…</span>}
      </div>

      {error && <p className="mb-4 rounded-md bg-rose-50 p-3 text-sm text-destructive">{error}</p>}
      {!data ? (
        range === "custom" && !path ? (
          <p className="text-sm text-muted-foreground">Choose a start and end date.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-28" />)}</div>
        )
      ) : (
        <div className={cn("space-y-6 transition-opacity", loading && "opacity-60")}>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Revenue" value={formatPKR(data.totalRevenue)} hint={`Avg. order ${formatPKR(data.averageOrderValue)}`} icon={<Banknote />} />
            <StatCard label="Orders" value={data.totalOrders} icon={<ShoppingBag />} hint="In selected period" />
            <StatCard label="Pending" value={data.pendingOrders} icon={<Clock />} tone="warning" hint={<Link href="/admin/orders?status=pending" className="underline">Review pending</Link>} />
            <StatCard label="Completed" value={data.completedOrders} icon={<CircleCheck />} tone="success" hint="Delivered" />
            <StatCard label="Cancelled" value={data.cancelledOrders} icon={<Ban />} tone="danger" />
            <StatCard label="Customers" value={data.totalCustomers} icon={<Users />} hint="Registered accounts" />
            <StatCard label="Products" value={data.totalProducts} icon={<Package />} />
            <StatCard label="Low-stock sizes" value={data.lowStockProducts.length} icon={<TriangleExclamationPoint />} tone={data.lowStockProducts.length ? "warning" : undefined} hint={<Link href="/admin/inventory?stock=low" className="underline">Open inventory</Link>} />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Panel className="p-5 xl:col-span-2">
              <div className="mb-4 flex items-baseline justify-between">
                <h2 className="font-medium">Revenue</h2>
                <span className="text-xs text-muted-foreground">COD orders + verified online payments, excl. cancelled/returned</span>
              </div>
              <RevenueChart data={data.revenueSeries} />
              <h3 className="mb-2 mt-6 text-sm font-medium">Orders</h3>
              <OrdersChart data={data.revenueSeries} />
            </Panel>
            <div className="space-y-6">
              <Panel className="p-5">
                <h2 className="mb-4 font-medium">Order status</h2>
                <ul className="space-y-2.5">
                  {data.statusBreakdown.length === 0 && <li className="text-sm text-muted-foreground">No orders in this period.</li>}
                  {[...data.statusBreakdown].sort((a, b) => b.count - a.count).map((s) => (
                    <li key={s.status} className="flex items-center gap-3 text-sm">
                      <StatusBadge status={s.status} className="w-24 justify-center" />
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-foreground/70" style={{ width: `${(s.count / Math.max(1, data.totalOrders)) * 100}%` }} />
                      </div>
                      <span className="w-8 text-right tabular-nums">{s.count}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel className="p-5">
                <h2 className="mb-4 font-medium">Payment methods</h2>
                <ul className="space-y-3 text-sm">
                  {data.paymentBreakdown.map((p) => (
                    <li key={p.method} className="flex justify-between">
                      <span>{p.method === "cod" ? "Cash on Delivery" : "Safepay"} <span className="text-muted-foreground">· {p.count}</span></span>
                      <span className="tabular-nums">{formatPKR(p.revenue)}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Panel className="xl:col-span-2">
              <div className="flex items-center justify-between p-5 pb-3">
                <h2 className="font-medium">Recent orders</h2>
                <Link href="/admin/orders" className="text-sm underline underline-offset-4">View all</Link>
              </div>
              <Table>
                <THead><TR><TH>Order</TH><TH>Customer</TH><TH>Status</TH><TH>Payment</TH><TH className="text-right">Total</TH></TR></THead>
                <TBody>
                  {data.recentOrders.map((o) => (
                    <TR key={o._id}>
                      <TD><Link href={`/admin/orders/${o._id}`} className="font-medium hover:underline">#{o.orderNumber}</Link><p className="text-xs text-muted-foreground">{formatDate(o.createdAt)}</p></TD>
                      <TD>{o.customer.fullName}</TD>
                      <TD><StatusBadge status={o.status} /></TD>
                      <TD><PaymentBadge status={o.paymentStatus} /></TD>
                      <TD className="text-right tabular-nums">{formatPKR(o.total)}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </Panel>
            <div className="space-y-6">
              <Panel className="p-5">
                <h2 className="mb-4 font-medium">Best sellers</h2>
                <ul className="space-y-3">
                  {data.bestSellers.map((b, i) => (
                    <li key={b._id} className="flex items-center gap-3 text-sm">
                      <span className="w-4 text-xs text-muted-foreground">{i + 1}</span>
                      <div className="relative size-10 shrink-0 overflow-hidden rounded bg-muted">{b.image && <Image src={b.image} alt="" fill sizes="40px" className="object-cover" />}</div>
                      <div className="min-w-0 flex-1"><p className="truncate">{b.name}</p><p className="text-xs text-muted-foreground">{b.quantity} sold</p></div>
                      <span className="tabular-nums text-xs">{formatPKR(b.revenue)}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel className="p-5">
                <h2 className="mb-4 flex items-center gap-2 font-medium"><Boxes className="size-4" /> Low stock</h2>
                <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
                  {data.lowStockProducts.length === 0 && <li className="text-muted-foreground">All sizes are well stocked.</li>}
                  {data.lowStockProducts.map((p) => (
                    <li key={`${p._id}-${p.size}`} className="flex justify-between gap-2">
                      <span className="truncate">{p.name} <span className="text-muted-foreground">· EU {p.size}</span></span>
                      <span className={cn("shrink-0 tabular-nums font-medium", p.stock === 0 ? "text-destructive" : "text-warning")}>{p.stock === 0 ? "Out" : `${p.stock} left`}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Range: {formatDate(data.range.from)} – {formatDate(data.range.to)}. {titleCase("all figures in PKR")}.</p>
        </div>
      )}
    </RequirePermission>
  );
}
