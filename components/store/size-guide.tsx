"use client";

import { Ruler } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SizeGuideTable } from "./size-guide-table";

export function SizeGuideDialog() {
  return (
    <Dialog>
      <DialogTrigger className="inline-flex items-center gap-1.5 text-xs underline underline-offset-4">
        <Ruler className="size-3.5" /> Size guide
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Size guide</DialogTitle>
          <DialogDescription>Our shoes use EU sizing. Measure your foot from heel to longest toe, in the evening.</DialogDescription>
        </DialogHeader>
        <SizeGuideTable />
      </DialogContent>
    </Dialog>
  );
}
