"use client";

import { Heart, LogOut, Menu, Package, Search, Settings, ShoppingBag, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { cn } from "@/lib/utils";
import { CartDrawer } from "./cart-drawer";
import { SearchDialog } from "./search-dialog";

interface Props {
  storeName: string;
  logoUrl?: string;
  categories: { name: string; slug: string }[];
}

export function Logo({ storeName, logoUrl, className }: { storeName: string; logoUrl?: string; className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center", className)} aria-label={`${storeName} home`}>
      {logoUrl ? (
        <Image src={logoUrl} alt={storeName} width={140} height={40} className="h-8 w-auto object-contain" />
      ) : (
        <span className="font-display text-xl font-medium leading-none tracking-tight">{storeName}</span>
      )}
    </Link>
  );
}

export function HeaderClient({ storeName, logoUrl, categories }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout, isStaff } = useAuth();
  const { count, setDrawerOpen } = useCart();
  const { ids } = useWishlist();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Desktop shows a short menu; every category is still in the mobile menu and the shop filters.
  const mobileNav = [
    { href: "/products", label: "Shop all" },
    { href: "/products?newArrival=true", label: "New in" },
    ...categories.map((c) => ({ href: `/category/${c.slug}`, label: c.name })),
    { href: "/products?onSale=true", label: "Sale" },
  ];
  const nav = [
    { href: "/products", label: "Shop all" },
    { href: "/products?newArrival=true", label: "New in" },
    ...categories.slice(0, 3).map((c) => ({ href: `/category/${c.slug}`, label: c.name.replace(/^Men's /, "") })),
    { href: "/products?onSale=true", label: "Sale" },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md transition-shadow supports-[backdrop-filter]:bg-background/75",
        scrolled && "shadow-[0_1px_0_0_rgba(0,0,0,0.02),0_8px_24px_-12px_rgba(0,0,0,0.12)]",
      )}
    >
      <div className="container-page flex h-16 items-center gap-6">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </Button>
          <Logo storeName={storeName} logoUrl={logoUrl} />
        </div>

        <nav className="hidden flex-1 lg:block" aria-label="Main">
          <ul className="flex items-center gap-7 text-sm">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-foreground/70 transition-colors hover:text-foreground">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-0.5">
          <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)} aria-label="Search">
            <Search className="size-5" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Account">
                <User className="size-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {user ? (
                <>
                  <DropdownMenuLabel>
                    <span className="block text-sm font-medium text-foreground">{user.name}</span>
                    <span className="block truncate">{user.email}</span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => router.push("/account")}>
                    <User /> My account
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => router.push("/account/orders")}>
                    <Package /> Orders
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => router.push("/wishlist")}>
                    <Heart /> Wishlist
                  </DropdownMenuItem>
                  {isStaff && (
                    <DropdownMenuItem onSelect={() => router.push("/admin")}>
                      <Settings /> Admin dashboard
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={async () => {
                      await logout();
                      router.push("/");
                    }}
                  >
                    <LogOut /> Sign out
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem onSelect={() => router.push(`/account/login?next=${encodeURIComponent(pathname)}`)}>
                    Sign in
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => router.push("/account/register")}>Create account</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => router.push("/track-order")}>
                    <Package /> Track an order
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="icon" className="relative hidden sm:inline-flex" asChild aria-label="Wishlist">
            <Link href="/wishlist">
              <Heart className="size-5" />
              {ids.size > 0 && (
                <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-accent text-[9px] font-semibold text-white">
                  {ids.size}
                </span>
              )}
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="relative" onClick={() => setDrawerOpen(true)} aria-label={`Cart, ${count} items`}>
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground">
                {count}
              </span>
            )}
          </Button>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Menu</SheetTitle>
            <SheetDescription>Site navigation</SheetDescription>
          </SheetHeader>
          <nav className="flex-1 overflow-y-auto px-5 py-4">
            <ul className="flex flex-col">
              {mobileNav.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    onClick={() => setMobileOpen(false)}
                    className="block border-b py-3.5 text-base"
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-3 text-sm">
              <Link href={user ? "/account" : "/account/login"} onClick={() => setMobileOpen(false)}>
                {user ? "My account" : "Sign in / Register"}
              </Link>
              <Link href="/wishlist" onClick={() => setMobileOpen(false)}>
                Wishlist
              </Link>
              <Link href="/track-order" onClick={() => setMobileOpen(false)}>
                Track order
              </Link>
            </div>
          </nav>
        </SheetContent>
      </Sheet>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <CartDrawer />
    </header>
  );
}
