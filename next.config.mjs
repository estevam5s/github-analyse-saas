/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "api.dicebear.com" },
      { protocol: "https", hostname: "pligxkmabyawemrfgciu.supabase.co" },
    ],
  },
  // endereços antigos dos documentos
  async redirects() {
    // Endereço antigo leva ao novo; /api continua respondendo nos dois (webhooks e integrações já cadastrados).
    return [
      { source: '/:p((?!api/|_next/).*)', has: [{ type: 'host', value: 'github.sysresearch.com.br' }], destination: 'https://gitanalytica.sysresearch.com.br/:p', permanent: true },
      ...['termos', 'privacidade', 'cookies', 'lgpd'].map((d) => ({ source: `/${d}`, destination: `/legal/${d}`, permanent: true }))];
  },
  async headers() {
    // Cabeçalhos de segurança (hardening — pentest saas-security-pentest)
    const s = [
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
      {
        key: "Content-Security-Policy",
        value: [
          "default-src 'self'",
          "script-src 'self' https://sistemas.estevamsouza.com.br 'unsafe-inline' https://js.stripe.com https://*.vercel-scripts.com https://challenges.cloudflare.com",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "img-src 'self' data: blob: https:",
          "font-src 'self' data: https://fonts.gstatic.com",
          "connect-src 'self' https://sistemas.estevamsouza.com.br https://*.supabase.co https://api.stripe.com https://api.github.com https://secsaas-gateway.vercel.app wss://*.supabase.co https://challenges.cloudflare.com",
          "frame-src https://js.stripe.com https://hooks.stripe.com https://challenges.cloudflare.com",
          "frame-ancestors 'self'",
          "base-uri 'self'",
          "object-src 'none'",
          "upgrade-insecure-requests",
        ].join("; "),
      },
    ];
    return [{ source: "/:path*", headers: s }];
  },
};
export default nextConfig;
