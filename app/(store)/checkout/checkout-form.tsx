"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { AddressDTO, OrderDTO, StoreSettingsDTO } from "@/types/api";
import { Banknote, CreditCard, LoaderCircle, Lock, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { CouponForm, SummaryItems, Totals } from "@/components/store/order-summary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/misc";
import { NativeSelect } from "@/components/ui/native-select";
import { EmptyState, Field, Skeleton } from "@/components/ui/primitives";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { useFetch } from "@/hooks/use-fetch";
import { track } from "@/lib/analytics";
import { ApiError, api, apiPost } from "@/lib/api";
import { MAJOR_CITIES, PROVINCES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { checkoutSchema, type CheckoutValues } from "@/lib/validators";

export function CheckoutForm() {
  const { user } = useAuth();
  const { quote, ready, lines, couponCode, clear, refresh } = useCart();
  const router = useRouter();
  const [addresses, setAddresses] = useState<AddressDTO[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const tracked = useRef(false);
  const placed = useRef(false);

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { fullName: "", phone: "", email: "", city: "", address: "", postalCode: "", notes: "", paymentMethod: "cod", saveAddress: true },
  });
  const { register, handleSubmit, setValue, control, formState: { errors } } = form;
  const [payment, saveAddress] = useWatch({ control, name: ["paymentMethod", "saveAddress"] });
  const { data: settings } = useFetch<StoreSettingsDTO>("/settings");
  const onlinePayment = settings?.onlinePaymentEnabled === true;

  // Prefill from the signed-in account and its default address.
  useEffect(() => {
    if (!user) return;
    if (!form.getValues("fullName")) setValue("fullName", user.name);
    if (!form.getValues("email")) setValue("email", user.email);
    if (!form.getValues("phone") && user.phone) setValue("phone", user.phone);
    api<AddressDTO[]>("/account/addresses")
      .then((list) => {
        setAddresses(list);
        const def = list.find((a) => a.isDefault) ?? list[0];
        if (def) applyAddress(def);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (quote && quote.items.length && !tracked.current) {
      tracked.current = true;
      track.beginCheckout(quote.items.map((i) => ({ id: i.productId, name: i.name, price: i.price, quantity: i.quantity, size: i.size })), quote.total);
    }
  }, [quote]);

  function applyAddress(a: AddressDTO) {
    setValue("fullName", a.fullName);
    setValue("phone", a.phone);
    setValue("province", a.province as CheckoutValues["province"]);
    setValue("city", a.city);
    setValue("address", a.address);
    setValue("postalCode", a.postalCode ?? "");
    setValue("saveAddress", false);
  }

  const onSubmit = async (v: CheckoutValues) => {
    setFormError(null);
    setSubmitting(true);
    try {
      const { order, accessToken } = await apiPost<{ order: OrderDTO; accessToken: string }>("/orders", {
        items: lines,
        couponCode: couponCode ?? "",
        customer: { fullName: v.fullName, phone: v.phone, email: v.email },
        shippingAddress: { province: v.province, city: v.city, address: v.address, postalCode: v.postalCode ?? "" },
        notes: v.notes || undefined,
        paymentMethod: v.paymentMethod,
        saveAddress: !!user && !!v.saveAddress,
      });
      placed.current = true;
      sessionStorage.setItem(`vc_order_${order.orderNumber}`, accessToken);
      track.purchase(
        order.orderNumber,
        order.items.map((i) => ({ id: i.product, name: i.name, price: i.price, quantity: i.quantity, size: i.size })),
        order.total,
        order.shippingFee,
      );
      clear();

      if (v.paymentMethod === "safepay") {
        try {
          const { checkoutUrl } = await apiPost<{ checkoutUrl: string }>("/payments/safepay/create", { orderId: order.orderNumber, token: accessToken });
          window.location.href = checkoutUrl;
          return;
        } catch (e) {
          toast.error(e instanceof ApiError ? e.message : "Could not start online payment");
        }
      }
      router.push(`/order-confirmation/${order.orderNumber}?token=${accessToken}`);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Could not place your order. Please try again.";
      setFormError(msg);
      toast.error(msg);
      if (e instanceof ApiError && e.status === 409) refresh();
      setSubmitting(false);
    }
  };

  if (!ready || !quote) return <Skeleton className="mt-8 h-[600px] w-full" />;
  if (quote.items.length === 0 && !placed.current)
    return (
      <EmptyState
        icon={<ShoppingBag />}
        title="Your bag is empty"
        description="Add something to your bag before checking out."
        action={
          <Button asChild>
            <Link href="/products">Continue shopping</Link>
          </Button>
        }
      />
    );

  const unavailable = quote.items.some((i) => !i.available);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 grid gap-10 lg:grid-cols-[1fr_420px] lg:gap-14">
      <div className="space-y-10">
        {!user && (
          <p className="rounded-lg bg-secondary/70 px-4 py-3 text-sm">
            Have an account?{" "}
            <Link href="/account/login?next=/checkout" className="font-medium underline underline-offset-4">
              Sign in
            </Link>{" "}
            for faster checkout, or continue as a guest.
          </p>
        )}

        <section>
          <h2 className="mb-5 text-lg font-medium">Contact</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="fullName" error={errors.fullName?.message} required className="sm:col-span-2">
              <Input id="fullName" autoComplete="name" aria-invalid={!!errors.fullName} {...register("fullName")} />
            </Field>
            <Field label="Mobile number" htmlFor="phone" error={errors.phone?.message} hint="We'll call to confirm COD orders" required>
              <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" aria-invalid={!!errors.phone} {...register("phone")} />
            </Field>
            <Field label="Email" htmlFor="email" error={errors.email?.message} hint="For your order confirmation" required>
              <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
            </Field>
          </div>
        </section>

        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-medium">Delivery address</h2>
            {addresses.length > 0 && (
              <NativeSelect
                className="h-9 w-48 text-xs"
                defaultValue=""
                onChange={(e) => {
                  const a = addresses.find((x) => x._id === e.target.value);
                  if (a) applyAddress(a);
                }}
                aria-label="Use a saved address"
              >
                <option value="" disabled>Saved addresses</option>
                {addresses.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.label || a.city}: {a.address.slice(0, 24)}
                  </option>
                ))}
              </NativeSelect>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Province" htmlFor="province" error={errors.province?.message} required>
              <NativeSelect id="province" defaultValue="" aria-invalid={!!errors.province} {...register("province")}>
                <option value="" disabled>Select province</option>
                {PROVINCES.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="City" htmlFor="city" error={errors.city?.message} required>
              <Input id="city" list="pk-cities" autoComplete="address-level2" aria-invalid={!!errors.city} {...register("city")} />
              <datalist id="pk-cities">
                {MAJOR_CITIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field label="Complete address" htmlFor="address" error={errors.address?.message} hint="House #, street, block/sector, area and a nearby landmark" required className="sm:col-span-2">
              <Textarea id="address" rows={3} autoComplete="street-address" aria-invalid={!!errors.address} {...register("address")} />
            </Field>
            <Field label="Postal code (optional)" htmlFor="postalCode" error={errors.postalCode?.message}>
              <Input id="postalCode" inputMode="numeric" autoComplete="postal-code" maxLength={5} {...register("postalCode")} />
            </Field>
            <Field label="Order notes (optional)" htmlFor="notes" className="sm:col-span-2">
              <Textarea id="notes" rows={2} placeholder="Delivery instructions, preferred time, etc." {...register("notes")} />
            </Field>
            {user && (
              <label className="flex items-center gap-2.5 text-sm sm:col-span-2">
                <Checkbox checked={!!saveAddress} onCheckedChange={(c) => setValue("saveAddress", !!c)} />
                Save this address to my account
              </label>
            )}
          </div>
        </section>

        <section>
          <h2 className="mb-5 text-lg font-medium">Payment</h2>
          <div className="grid gap-3" role="radiogroup">
            {[
              { value: "cod" as const, Icon: Banknote, title: "Cash on Delivery", text: "Pay in cash when your order arrives." },
              ...(onlinePayment
                ? [{ value: "safepay" as const, Icon: CreditCard, title: "Pay online with Safepay", text: "Debit/credit card, bank account or wallet. Secured by Safepay." }]
                : []),
            ].map(({ value, Icon, title, text }) => (
              <label
                key={value}
                className={cn(
                  "flex cursor-pointer items-start gap-4 rounded-xl border bg-white p-4 transition",
                  payment === value ? "border-foreground ring-1 ring-foreground" : "hover:border-foreground/30",
                )}
              >
                <input type="radio" value={value} className="mt-1 accent-[var(--primary)]" {...register("paymentMethod")} />
                <div className="flex-1">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    <Icon className="size-4" /> {title}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{text}</p>
                </div>
              </label>
            ))}
          </div>
        </section>
      </div>

      <aside className="h-fit space-y-6 rounded-xl border bg-white p-6 lg:sticky lg:top-32">
        <h2 className="font-medium">Order summary</h2>
        <SummaryItems quote={quote} />
        <CouponForm />
        <Totals quote={quote} />
        {formError && (
          <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-destructive" role="alert">
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={submitting || unavailable}>
          {submitting ? <LoaderCircle className="animate-spin" /> : <Lock />}
          {unavailable ? "Update your bag to continue" : payment === "safepay" ? "Continue to payment" : "Place order"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          By placing your order you agree to our{" "}
          <Link href="/policies/terms" className="underline">terms and conditions</Link>,{" "}
          <Link href="/policies/returns" className="underline">returns policy</Link> and{" "}
          <Link href="/policies/privacy" className="underline">privacy policy</Link>.
        </p>
      </aside>
    </form>
  );
}
