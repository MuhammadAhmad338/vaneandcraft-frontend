/**
 * Hosts the site may show images from. next.config.ts passes these to next/image, and the admin
 * uploader rejects pasted links from anywhere else (they would fail to display on the store).
 *
 * - Any S3 bucket URL: https://<bucket>.s3.<region>.amazonaws.com/...
 * - NEXT_PUBLIC_IMAGE_HOST: optional extra host, e.g. a CloudFront or custom domain set as the backend's S3_PUBLIC_URL
 * - images.unsplash.com: used by the optional sample catalog (`npm run seed -- --sample` in the backend)
 */
const extraHost = process.env.NEXT_PUBLIC_IMAGE_HOST?.trim() || undefined;

export const imageRemotePatterns: { protocol: "https"; hostname: string; pathname: string }[] = [
  { protocol: "https", hostname: "*.s3.*.amazonaws.com", pathname: "/**" },
  { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
  ...(extraHost ? [{ protocol: "https" as const, hostname: extraHost, pathname: "/**" }] : []),
];

/** Same rules as imageRemotePatterns, for checking a pasted URL in the browser. */
export function isAllowedImageUrl(raw: string) {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:") return false;
    const h = u.hostname;
    return /^[^.]+(\.[^.]+)*\.s3\.[^.]+\.amazonaws\.com$/.test(h) || h === "images.unsplash.com" || (!!extraHost && h === extraHost);
  } catch {
    return false;
  }
}
