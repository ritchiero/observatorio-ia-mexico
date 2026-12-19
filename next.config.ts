import type { NextConfig } from "next";
import { aliasCaso241, caso241 } from "./data/casos-ia-editoriales";
import { anuncioReclasificado, iniciativaDiciembre } from "./data/indice-editorial-16-dic";

const contentSecurityPolicyReportOnly = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https: wss:",
  "frame-src 'self' https://www.googletagmanager.com https://platform.twitter.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
].join("; ");

const securityHeaders = [
  {
    key: "Content-Security-Policy-Report-Only",
    value: contentSecurityPolicyReportOnly,
  },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), geolocation=(), microphone=(), payment=(), usb=()",
  },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return ["", "/en"].flatMap(prefix => [
      ...aliasCaso241.map(id => ({
        source: `${prefix}/casos-ia/${id}`, destination: `${prefix}/casos-ia/${caso241}`, permanent: true,
      })),
      { source: `${prefix}/anuncio/${anuncioReclasificado}`, destination: `${prefix}/legislacion/${iniciativaDiciembre.id}`, permanent: true },
      { source: `${prefix}/actividad`, destination: `${prefix}/historial`, permanent: true },
      { source: `${prefix}/dashboard`, destination: `${prefix || "/"}#tracker`, permanent: true },
      { source: `${prefix}/demo-expandible`, destination: `${prefix}/legislacion`, permanent: true },
      { source: `${prefix}/ia-pi/casos`, destination: `${prefix}/casos-ia?tema=propiedad_intelectual`, permanent: true },
      { source: `${prefix}/ia-pi/criterios`, destination: `${prefix}/casos-ia?tema=propiedad_intelectual&criterio=con_criterio`, permanent: true },
      { source: `${prefix}/ia-pi/propuestas`, destination: `${prefix}/legislacion?tema=propiedad_intelectual`, permanent: true },
      { source: `${prefix}/ia-pi/problematicas`, destination: `${prefix}/ia-pi`, permanent: true },
    ]);
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/api/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
    ];
  },
};

export default nextConfig;
