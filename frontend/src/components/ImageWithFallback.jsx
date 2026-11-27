import { useState } from "react";

// Inline SVG placeholder: works offline, no extra request.
const FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='#1c1c1f'/><circle cx='200' cy='200' r='70' fill='none' stroke='#c9a24b' stroke-width='6'/><path d='M200 160v42l28 18' fill='none' stroke='#c9a24b' stroke-width='6' stroke-linecap='round'/></svg>`
  );

// Uploaded images are served by the backend at /uploads/... In production, when the API is on another
// domain (VITE_API_URL is set), point those paths at the API's origin.
const API = import.meta.env.VITE_API_URL || "";
const ORIGIN = API ? new URL(API, window.location.origin).origin : "";
const resolve = (src) => (src && src.startsWith("/uploads/") ? ORIGIN + src : src);

export default function ImageWithFallback({ src, alt, className = "", ...rest }) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={failed || !src ? FALLBACK : resolve(src)}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
