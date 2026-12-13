"use client";

import type { Paginated, UserDTO } from "@/types/api";
import { Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RequirePermission } from "@/components/admin/admin-shell";
import { PageHeader, Pager, Panel, SearchInput } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/misc";
import { EmptyState, TBody, TD, TH, THead, TR, Table } from "@/components/ui/primitives";
import { useFetch } from "@/hooks/use-fetch";
import { buildQuery, formatDate, formatPKR } from "@/lib/utils";

type Row = UserDTO & { orderCount: number; totalSpent: number; lastOrderAt: string | null };

export default function CustomersPage() {
  const [q, setQ] = useState("");
  const [blocked, setBlocked] = useState(false);
  const [page, setPage] = useState(1);
  const { data, loading } = useFetch<Paginated<Row>>(`/customers${buildQuery({ q, blocked: blocked || undefined, page })}`);
  return (
    <RequirePermission perm="customers:read">
      <PageHeader title="Customers" description="Registered customer accounts. Guest orders appear under Orders." />
      <Panel>
        <div className="flex flex-wrap items-center gap-4 border-b p-4">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Name, email or phone" />
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={blocked} onCheckedChange={(c) => { setBlocked(!!c); setPage(1); }} /> Blocked only</label>
        </div>
        {data && !data.items.length ? (
          <EmptyState icon={<Users />} title="No customers found" />
        ) : (
          <Table className={loading ? "opacity-60" : ""}>
            <THead><TR><TH>Customer</TH><TH>Phone</TH><TH>Joined</TH><TH>Orders</TH><TH>Last order</TH><TH className="text-right">Total spent</TH></TR></THead>
            <TBody>
              {data?.items.map((c) => (
                <TR key={c._id}>
                  <TD><Link href={`/admin/customers/${c._id}`} className="font-medium hover:underline">{c.name}</Link> {c.isBlocked && <Badge variant="danger">Blocked</Badge>}<p className="text-xs text-muted-foreground">{c.email}</p></TD>
                  <TD>{c.phone ?? "–"}</TD>
                  <TD className="text-muted-foreground">{formatDate(c.createdAt)}</TD>
                  <TD>{c.orderCount}</TD>
                  <TD className="text-muted-foreground">{c.lastOrderAt ? formatDate(c.lastOrderAt) : "–"}</TD>
                  <TD className="text-right tabular-nums">{formatPKR(c.totalSpent)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
        {data && <Pager page={data.page} totalPages={data.totalPages} total={data.total} onPage={setPage} />}
      </Panel>
    </RequirePermission>
  );
}
