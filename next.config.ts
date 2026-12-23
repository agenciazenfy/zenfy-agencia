import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // Vídeo da VSL e pôster: cache longo na CDN da Vercel
      { source: "/video/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
  async redirects() {
    return [
      // Endereços do site anterior
      { source: "/servicos", destination: "/solucoes", permanent: true },
      { source: "/servicos/:path*", destination: "/solucoes", permanent: true },
      { source: "/solicitar-orcamento", destination: "/contato", permanent: true },
      { source: "/admin", destination: "/admin/visao-geral", permanent: false },
      { source: "/cliente", destination: "/cliente/dashboard", permanent: false },
    ];
  },
};

export default nextConfig;
