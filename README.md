# Vane & Craft: storefront and admin

The website for the Vane & Craft footwear store: the customer storefront and the admin dashboard at `/admin`. Built with Next.js (App Router), React, TypeScript and Tailwind CSS.

It needs the API from [vaneandcraft-backend](https://github.com/MuhammadAhmad338/vaneandcraft-backend) to be running. The browser only talks to this site: Next.js forwards every `/api/*` request to the API (see `next.config.ts`), so the login cookie stays first-party and there is no CORS to configure.

## Run it locally

You need Node 20.6 or newer, and the backend running (by default on http://localhost:4000).

```bash
npm install
cp .env.example .env.local    # then edit it if needed
npm run dev                   # http://localhost:3000
```

The admin dashboard is at http://localhost:3000/admin. Sign in with the admin account the backend's seed created.

## Configuration

`.env.local` (never committed):

| Variable | Notes |
| --- | --- |
| `BACKEND_URL` | The API's URL. Default `http://localhost:4000`. |
| `NEXT_PUBLIC_SITE_URL` | This site's public URL, used for metadata |
| `NEXT_PUBLIC_IMAGE_HOST` | Optional. Images are allowed from any S3 bucket URL by default. Set this only if the backend serves images from CloudFront or your own domain (`S3_PUBLIC_URL`), e.g. `images.yourstore.pk`. |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4. Off while empty. |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta Pixel. Off while empty. |

The store sends `view_item`, `add_to_cart`, `begin_checkout` and `purchase` analytics events.

## Where things are

| Path | |
| --- | --- |
| `app/(store)/` | Storefront pages: home, shop, product, cart, checkout, account |
| `app/admin/` | Admin dashboard |
| `components/` | UI components (`ui/` base components, `store/`, `admin/`) |
| `services/catalog.ts` | Cached server-side reads of the catalog |
| `hooks/` | Auth, cart and wishlist state |
| `types/api.ts` | Types for the API's JSON. Keep in step with the backend's models. |
| `lib/password.ts` | Password rules shown live in forms. Keep in step with the backend's `src/validators/password.js`. |

## Scripts

| Command | |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | Lint |
| `npx tsc --noEmit` | Typecheck |

## Deploying

Vercel works out of the box: import the repo and set `BACKEND_URL` to the deployed API's URL, and `NEXT_PUBLIC_SITE_URL` to this site's URL. On the backend, set `CLIENT_URL` to this site's URL.
