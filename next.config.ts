import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js 16 bloque par défaut les requêtes dev cross-origin. On autorise :
  // - les IP du LAN (test sur téléphone via Wi-Fi)
  // - les tunnels Cloudflare (HTTPS depuis n'importe où)
  allowedDevOrigins: [
    "192.168.1.3",
    "*.trycloudflare.com",
    "*.ngrok-free.app",
    "*.ngrok.io",
  ],
  // Cours en PDF et figures du dossier public : Next.js les faisait revérifier à
  // chaque affichage. Gardés un jour sur l'appareil, puis vérifiés (ETag).
  async headers() {
    return [
      {
        source: "/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
