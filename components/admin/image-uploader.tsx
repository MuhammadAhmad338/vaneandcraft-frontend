"use client";

import type { ImageAsset } from "@/types/api";
import { ArrowLeft, ArrowRight, ImagePlus, Link2, LoaderCircle, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, errorMessage } from "@/lib/api";
import { isAllowedImageUrl } from "@/lib/image-hosts";

/** Upload to S3 via the API, or paste an image URL. First image is the primary one. */
export function ImageUploader({
  value,
  onChange,
  folder = "products",
  max = 12,
}: {
  value: ImageAsset[];
  onChange(v: ImageAsset[]): void;
  folder?: "products" | "categories" | "branding";
  max?: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const fd = new FormData();
    [...files].slice(0, max - value.length).forEach((f) => fd.append("images", f));
    setBusy(true);
    try {
      const res = await api<{ url: string; publicId: string }[]>(`/uploads?folder=${folder}`, { method: "POST", body: fd });
      onChange([...value, ...res]);
      toast.success(`${res.length} image(s) uploaded`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  const addUrl = () => {
    const raw = url.trim();
    if (!isAllowedImageUrl(raw)) {
      toast.error("Use an https:// link to an image in your S3 bucket (or upload the file instead)");
      return;
    }
    onChange([...value, { url: new URL(raw).toString() }]);
    setUrl("");
  };

  const move = (i: number, d: number) => {
    const next = [...value];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((img, i) => (
          <div key={img.url + i} className="group relative aspect-square overflow-hidden rounded-lg border bg-muted">
            <Image src={img.url} alt={img.alt ?? ""} fill sizes="160px" className="object-cover" />
            {i === 0 && max > 1 && <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">Primary</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/60 p-1.5 opacity-0 transition group-hover:opacity-100">
              <div className="flex gap-1">
                {i > 0 && <button type="button" onClick={() => move(i, -1)} className="rounded bg-white/90 p-1" aria-label="Move left"><ArrowLeft className="size-3" /></button>}
                {i < value.length - 1 && <button type="button" onClick={() => move(i, 1)} className="rounded bg-white/90 p-1" aria-label="Move right"><ArrowRight className="size-3" /></button>}
              </div>
              <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="rounded bg-white/90 p-1" aria-label="Remove image"><X className="size-3" /></button>
            </div>
          </div>
        ))}
        {value.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed text-xs text-muted-foreground transition hover:border-foreground/40 hover:text-foreground"
          >
            {busy ? <LoaderCircle className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
            {busy ? "Uploading…" : "Upload"}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={max > 1} hidden onChange={(e) => upload(e.target.files)} />
      {value.length < max && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Link2 className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image URL" className="pl-9" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addUrl())} />
          </div>
          <Button type="button" variant="outline" onClick={addUrl} disabled={!url}>Add</Button>
        </div>
      )}
    </div>
  );
}
