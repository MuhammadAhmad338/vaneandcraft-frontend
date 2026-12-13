"use client";

import { Heart, KeyRound, LogOut, MapPin, Package, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/account", label: "Profile", Icon: User },
  { href: "/account/orders", label: "Orders", Icon: Package },
  { href: "/account/addresses", label: "Addresses", Icon: MapPin },
  { href: "/wishlist", label: "Wishlist", Icon: Heart },
  { href: "/account/password", label: "Password", Icon: KeyRound },
];

/** Client-side guard + sidebar for account pages. The API enforces auth regardless. */
export function AccountShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  // Pages a signed-out visitor must be able to use.
  const isAuthPage = ["/account/login", "/account/register", "/account/forgot-password", "/account/reset-password"].includes(pathname);

  useEffect(() => {
    if (!loading && !user && !isAuthPage) router.replace(`/account/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, isAuthPage, pathname, router]);

  if (isAuthPage) return <>{children}</>;
  if (loading || !user)
    return (
      <div className="container-page py-14">
        <Skeleton className="h-96 w-full" />
      </div>
    );

  return (
    <div className="container-page py-10 md:py-14">
      <p className="eyebrow">My account</p>
      <h1 className="mt-2 font-display text-4xl tracking-tight">Hello, {user.name.split(" ")[0]}</h1>
      <div className="mt-10 grid gap-10 md:grid-cols-[220px_1fr]">
        <nav className="flex gap-1 overflow-x-auto md:flex-col" aria-label="Account">
          {NAV.map(({ href, label, Icon }) => {
            const active = href === "/account" ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={cn("flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2.5 text-sm", active ? "bg-primary text-primary-foreground" : "hover:bg-secondary")}>
                <Icon className="size-4" /> {label}
              </Link>
            );
          })}
          <button
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-sm text-muted-foreground hover:bg-secondary"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
