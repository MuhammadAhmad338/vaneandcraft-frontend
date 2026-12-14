import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { getCategories, getSettings } from "@/services/catalog";
import { NewsletterForm } from "./newsletter-form";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon, YouTubeIcon } from "./social-icons";

export async function Footer() {
  const [s, categories] = await Promise.all([getSettings(), getCategories()]);
  const socials = [
    { href: s.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: s.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: s.social.tiktok, label: "TikTok", Icon: TikTokIcon },
    { href: s.social.youtube, label: "YouTube", Icon: YouTubeIcon },
    { href: s.whatsappNumber ? `https://wa.me/${s.whatsappNumber}` : undefined, label: "WhatsApp", Icon: WhatsAppIcon },
  ].filter((x) => x.href);

  return (
    <footer className="mt-16 bg-primary text-primary-foreground">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <p className="font-display text-2xl">{s.storeName}</p>
          <p className="mt-3 max-w-xs text-sm text-primary-foreground/60">{s.tagline}</p>
          <ul className="mt-6 space-y-2.5 text-sm text-primary-foreground/80">
            {s.address && (
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0" /> {s.address}
              </li>
            )}
            {s.contactPhone && (
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0" /> <a href={`tel:${s.contactPhone.replace(/\s/g, "")}`}>{s.contactPhone}</a>
              </li>
            )}
            {s.contactEmail && (
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0" /> <a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a>
              </li>
            )}
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium text-primary-foreground/60">Shop</p>
          <ul className="mt-4 space-y-2.5 text-sm text-primary-foreground/80">
            <li><Link href="/products?newArrival=true" className="hover:text-white">New arrivals</Link></li>
            {categories.map((c) => (
              <li key={c._id}>
                <Link href={`/category/${c.slug}`} className="hover:text-white">{c.name}</Link>
              </li>
            ))}
            <li><Link href="/products?onSale=true" className="hover:text-white">Sale</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium text-primary-foreground/60">Help</p>
          <ul className="mt-4 space-y-2.5 text-sm text-primary-foreground/80">
            <li><Link href="/track-order" className="hover:text-white">Track your order</Link></li>
            <li><Link href="/policies/shipping" className="hover:text-white">Delivery information</Link></li>
            <li><Link href="/policies/returns" className="hover:text-white">Returns policy</Link></li>
            <li><Link href="/policies/exchange" className="hover:text-white">Size exchange</Link></li>
            <li><Link href="/policies/size-guide" className="hover:text-white">Size guide</Link></li>
            <li><Link href="/policies/privacy" className="hover:text-white">Privacy policy</Link></li>
            <li><Link href="/policies/terms" className="hover:text-white">Terms and conditions</Link></li>
            <li><Link href="/account" className="hover:text-white">My account</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium text-primary-foreground/60">Newsletter</p>
          <p className="mt-4 text-sm text-primary-foreground/70">Early access to new collections and members-only offers.</p>
          <NewsletterForm variant="dark" className="mt-4" />
          {socials.length > 0 && (
            <div className="mt-6 flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full border border-white/15 text-primary-foreground/80 transition hover:border-white/40 hover:text-white"
                >
                  <Icon />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-xs text-primary-foreground/50 sm:flex-row">
          <p>© {s.storeName}. Crafted in Pakistan.</p>
          <div className="flex items-center gap-3">
            <span>Cash on Delivery</span>
            <span aria-hidden>·</span>
            {s.onlinePaymentEnabled && (
              <>
                <span>Safepay secure payments</span>
                <span aria-hidden>·</span>
              </>
            )}
            <span>Prices in PKR</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
