"use client";

import type { Permission } from "@/types/api";
import {
  Boxes,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  ShoppingBag,
  Tags,
  Ticket,
  UserCog,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/primitives";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const NAV: { href: string; label: string; Icon: typeof Package; perm: Permission }[] = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard, perm: "dashboard:view" },
  { href: "/admin/orders", label: "Orders", Icon: ShoppingBag, perm: "orders:read" },
  { href: "/admin/products", label: "Products", Icon: Package, perm: "products:read" },
  { href: "/admin/categories", label: "Categories", Icon: Tags, perm: "categories:write" },
  { href: "/admin/inventory", label: "Inventory", Icon: Boxes, perm: "inventory:read" },
  { href: "/admin/customers", label: "Customers", Icon: Users, perm: "customers:read" },
  { href: "/admin/coupons", label: "Discounts", Icon: Ticket, perm: "coupons:write" },
  { href: "/admin/reviews", label: "Reviews", Icon: MessageSquare, perm: "reviews:moderate" },
  { href: "/admin/settings", label: "Store settings", Icon: Settings, perm: "settings:write" },
  { href: "/admin/staff", label: "Staff & roles", Icon: UserCog, perm: "staff:manage" },
];

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { can } = useAuth();
  return (
    <nav className="flex flex-col gap-0.5 p-3">
      {NAV.filter((n) => can(n.perm)).map(({ href, label, Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
              active ? "bg-white/10 font-medium text-white" : "text-white/65 hover:bg-white/5 hover:text-white",
            )}
          >
            <Icon className="size-4" /> {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, loading, isStaff, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isStaff) router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, isStaff, pathname, router]);

  if (loading || !user || !isStaff)
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary/40">
        <Skeleton className="h-10 w-40" />
      </div>
    );

  const sidebar = (
    <div className="flex h-full flex-col bg-[#171412] text-white">
      <div className="flex h-16 items-center gap-2 border-b border-white/10 px-6">
        <span className="font-display text-lg">Vane &amp; Craft</span>
        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-white/70">Admin</span>
      </div>
      <div className="flex-1 overflow-y-auto">
        <Nav onNavigate={() => setOpen(false)} />
      </div>
      <div className="border-t border-white/10 p-4">
        <p className="truncate text-sm font-medium">{user.name}</p>
        <p className="text-xs text-white/50">{ROLE_LABELS[user.role]}</p>
        <div className="mt-3 flex gap-2">
          <Link href="/" target="_blank" className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-white/15 py-1.5 text-xs text-white/80 hover:bg-white/5">
            <ExternalLink className="size-3.5" /> Store
          </Link>
          <button
            onClick={async () => {
              await logout();
              router.replace("/admin/login");
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-white/15 py-1.5 text-xs text-white/80 hover:bg-white/5"
          >
            <LogOut className="size-3.5" /> Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6f5f3] lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="no-print sticky top-0 hidden h-screen lg:block">{sidebar}</aside>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-64 border-0 p-0">
          <SheetTitle className="sr-only">Admin navigation</SheetTitle>
          <SheetDescription>Admin navigation</SheetDescription>
          {sidebar}
        </SheetContent>
      </Sheet>
      <div className="min-w-0">
        <div className="no-print sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-white/80 px-4 backdrop-blur lg:hidden">
          <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Open navigation">
            <Menu className="size-5" />
          </Button>
          <span className="font-display">Admin</span>
        </div>
        <main className="mx-auto max-w-[1400px] p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

/** Renders children only for staff holding one of the permissions. The API enforces this too. */
export function RequirePermission({ perm, children }: { perm: Permission | Permission[]; children: React.ReactNode }) {
  const { can } = useAuth();
  const perms = Array.isArray(perm) ? perm : [perm];
  if (!can(...perms))
    return (
      <div className="rounded-xl border bg-white p-10 text-center">
        <p className="font-display text-xl">Access restricted</p>
        <p className="mt-2 text-sm text-muted-foreground">Your role doesn’t have permission to view this page.</p>
      </div>
    );
  return <>{children}</>;
}
