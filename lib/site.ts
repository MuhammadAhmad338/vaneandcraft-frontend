/**
 * The store's public address, e.g. https://75-101-197-175.sslip.io (set NEXT_PUBLIC_SITE_URL at build time;
 * deploy/ec2/deploy.sh does this). Used for canonical links, social previews, robots.txt and sitemap.xml.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const absoluteUrl = (path = "/") => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
