import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="font-display text-4xl">This page has walked off</h1>
      <p className="max-w-sm text-muted-foreground">The page you’re looking for doesn’t exist or has been moved.</p>
      <div className="mt-2 flex gap-3">
        <Button asChild><Link href="/">Go home</Link></Button>
        <Button variant="outline" asChild><Link href="/products">Shop all</Link></Button>
      </div>
    </div>
  );
}
