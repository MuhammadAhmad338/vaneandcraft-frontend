import Link from "next/link";
import type { StoreSettingsDTO } from "@/types/api";

/**
 * Privacy policy and terms and conditions. Written for this store's actual behaviour (what it collects,
 * which services see it, COD-first checkout). Store name and contact details come from Admin → Settings.
 * Review with a lawyer before relying on them; update LAST_UPDATED when you change the text.
 */
export const LAST_UPDATED = "14 December 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-2xl tracking-tight text-foreground">{title}</h2>
      {children}
    </section>
  );
}

function List({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

function ContactLines({ s }: { s: StoreSettingsDTO }) {
  const lines = [
    s.contactEmail && (
      <>
        Email: <a className="underline" href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a>
      </>
    ),
    s.contactPhone && <>Phone: {s.contactPhone}</>,
    s.whatsappNumber && (
      <>
        WhatsApp: <a className="underline" href={`https://wa.me/${s.whatsappNumber}`}>+{s.whatsappNumber}</a>
      </>
    ),
    s.address && <>Address: {s.address}</>,
  ].filter(Boolean) as React.ReactNode[];
  return lines.length ? <List items={lines} /> : <p>Use the contact details shown at the bottom of every page.</p>;
}

export function PrivacyPolicy({ s }: { s: StoreSettingsDTO }) {
  const store = s.storeName;
  const ga = Boolean(process.env.NEXT_PUBLIC_GA_ID);
  const pixel = Boolean(process.env.NEXT_PUBLIC_META_PIXEL_ID);
  return (
    <div className="space-y-10">
      <p>
        This policy explains what information {store} collects when you visit our website or place an order, why we
        collect it, who we share it with and the choices you have. By using this website you agree to this policy.
      </p>

      <Section title="Information we collect">
        <List
          items={[
            <>
              <strong>Order details:</strong> your full name, phone number, email address, province, city, delivery
              address, optional postal code and order notes, and the items, sizes and prices you order.
            </>,
            <>
              <strong>Account details</strong> (if you create an account): your name, email, phone number, saved
              addresses, wishlist and order history. Your password is stored only as a secure one-way hash; we can never
              see it.
            </>,
            <>
              <strong>Reviews:</strong> your rating and comments, published with your name.
            </>,
            <>
              <strong>Newsletter:</strong> your email address, if you subscribe.
            </>,
            <>
              <strong>Payments:</strong> for Cash on Delivery we record only the payment method and status. If online
              payment is offered, card details are entered on our payment provider&apos;s secure page and never reach our
              servers.
            </>,
            <>
              <strong>Technical information:</strong> your IP address and basic request details, used briefly to keep
              the website secure (for example, to limit repeated sign-in attempts).
            </>,
          ]}
        />
      </Section>

      <Section title="How we use your information">
        <List
          items={[
            "To process, confirm, deliver and support your orders, including calling or messaging you about delivery.",
            "To run your account, saved addresses and wishlist.",
            "To handle returns, exchanges and customer questions.",
            "To send emails you need, such as password resets and order updates.",
            "To send our newsletter, only if you subscribed. You can unsubscribe at any time by contacting us.",
            "To prevent fraud and abuse and to keep the website secure.",
            "To understand which products are popular and improve our store.",
          ]}
        />
        <p>We do not sell your personal information.</p>
      </Section>

      <Section title="Who we share it with">
        <p>We share only what each service needs to do its job:</p>
        <List
          items={[
            "Courier and delivery partners: your name, phone number and delivery address, to deliver your order.",
            "Hosting and database providers (Amazon Web Services, MongoDB Atlas): to store the website and your data securely.",
            "Email provider (Resend): to deliver emails such as password resets and order notifications.",
            ...(ga ? ["Google Analytics: anonymous information about how visitors use the website."] : []),
            ...(pixel ? ["Meta (Facebook) Pixel: information about visits and purchases, to measure our advertising."] : []),
            "Authorities: if the law requires it, or to protect our customers and business from fraud.",
          ]}
        />
      </Section>

      <Section title="Cookies and storage">
        <List
          items={[
            <>
              <strong>Sign-in cookie:</strong> keeps you signed in for up to 7 days. It is required for your account to
              work.
            </>,
            <>
              <strong>Shopping bag:</strong> if you are not signed in, your bag is saved in your own browser so it is
              still there when you come back.
            </>,
            ...(ga || pixel
              ? [
                  <>
                    <strong>Analytics and advertising cookies</strong>
                    {ga && pixel ? " from Google and Meta" : ga ? " from Google" : " from Meta"} help us understand
                    visits and measure ads. You can block them in your browser settings.
                  </>,
                ]
              : []),
          ]}
        />
      </Section>

      <Section title="How long we keep it">
        <p>
          We keep order records for as long as needed for accounting, tax, warranty and legal purposes. We keep account
          information until you ask us to delete your account. Reviews stay published until you or we remove them.
        </p>
      </Section>

      <Section title="Your choices and rights">
        <List
          items={[
            "See and update your name, phone number, addresses and password in your account.",
            "Ask us for a copy of the personal information we hold about you.",
            "Ask us to correct or delete your information or your account. We may keep order records the law requires us to keep.",
            "Unsubscribe from the newsletter at any time by contacting us.",
          ]}
        />
        <p>To make a request, contact us using the details below.</p>
      </Section>

      <Section title="Security">
        <p>
          Our website uses HTTPS encryption, passwords are stored as one-way hashes, and access to customer data is
          limited to staff who need it. No system is perfectly secure, so please use a strong password that you do not
          use elsewhere.
        </p>
      </Section>

      <Section title="Children">
        <p>
          Our store is intended for adults. Children under 18 should place orders with the help of a parent or
          guardian.
        </p>
      </Section>

      <Section title="Changes to this policy">
        <p>
          We may update this policy from time to time. The date at the top shows the latest version. Significant changes
          will be shown on the website.
        </p>
      </Section>

      <Section title="Contact us">
        <ContactLines s={s} />
      </Section>
    </div>
  );
}

export function TermsAndConditions({ s }: { s: StoreSettingsDTO }) {
  const store = s.storeName;
  const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;
  return (
    <div className="space-y-10">
      <p>
        These terms apply to everyone who uses the {store} website or buys from us. By browsing the website, creating
        an account or placing an order you agree to them. Please also read our{" "}
        <Link href="/policies/privacy" className="underline">Privacy policy</Link>.
      </p>

      <Section title="Orders">
        <List
          items={[
            "Placing an order is an offer to buy. Your order is accepted once we confirm it, usually by phone, WhatsApp, SMS or email.",
            "We may cancel or refuse an order, for example if an item is out of stock, a price or product detail was shown in error, the delivery details cannot be confirmed, or we suspect fraud. If you already paid, we refund you in full.",
            "Please check your size, phone number and address before placing an order. We are not responsible for delays caused by incorrect details.",
          ]}
        />
      </Section>

      <Section title="Prices and payment">
        <List
          items={[
            "All prices are in Pakistani Rupees (PKR).",
            `Delivery costs ${rs(s.shippingFee)} and is free on orders over ${rs(s.freeShippingThreshold)}, unless shown otherwise at checkout.`,
            "Cash on Delivery: please pay the courier the full order amount when your order arrives. Repeatedly refusing Cash on Delivery orders may lead us to decline future orders.",
            "Discount codes are subject to their own conditions (such as minimum order amount, expiry date and usage limits), cannot be exchanged for cash and only one code can be used per order.",
            "Product colours may look slightly different on screen than in person.",
          ]}
        />
      </Section>

      <Section title="Delivery">
        <p>
          {s.deliveryInfo ||
            "We deliver across Pakistan. Delivery times are estimates and may be longer in remote areas or during holidays."}
        </p>
        <p>
          Please inspect the parcel when it arrives. If it is damaged or something is missing, tell us within 48 hours
          with photos. See <Link href="/policies/shipping" className="underline">Delivery information</Link>.
        </p>
      </Section>

      <Section title="Returns and exchanges">
        <p>
          Returns and size exchanges follow our{" "}
          <Link href="/policies/returns" className="underline">Returns policy</Link> and{" "}
          <Link href="/policies/exchange" className="underline">Size exchange policy</Link>. Items must be unworn, in
          their original box and condition. This does not affect any rights you have under Pakistani consumer protection
          law.
        </p>
      </Section>

      <Section title="Your account">
        <List
          items={[
            "Keep your password private. You are responsible for activity on your account.",
            "Give accurate information and keep it up to date.",
            "We may suspend accounts that are used for fraud, abuse or to break these terms.",
          ]}
        />
      </Section>

      <Section title="Reviews">
        <p>
          Reviews are published straight away with your name. By posting one you confirm it reflects your honest
          experience and you allow us to display it on our website and marketing. We may hide or remove reviews that are
          abusive, offensive, spam, unrelated to the product or that share personal information.
        </p>
      </Section>

      <Section title="Website content">
        <p>
          All photos, designs, text and logos on this website belong to {store} or are used with permission. You may not
          copy or reuse them without our written consent.
        </p>
      </Section>

      <Section title="Liability">
        <p>
          We take care to keep the website accurate and available, but we cannot guarantee it will always be error-free
          or uninterrupted. To the extent the law allows, our responsibility for any order is limited to the amount you
          paid for it. Nothing in these terms limits liability that cannot be limited by law.
        </p>
      </Section>

      <Section title="Governing law">
        <p>These terms are governed by the laws of Pakistan, and disputes are subject to the courts of Pakistan.</p>
      </Section>

      <Section title="Changes to these terms">
        <p>
          We may update these terms. The version on the website when you place an order applies to that order.
        </p>
      </Section>

      <Section title="Contact us">
        <ContactLines s={s} />
      </Section>
    </div>
  );
}
