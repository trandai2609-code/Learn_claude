import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ClaudeCert Prep",
    short_name: "ClaudeCert",
    description: "Claude Certified Architect – Foundations study app (EN/VN)",
    start_url: "/",
    display: "standalone",
    background_color: "#faf9f6",
    theme_color: "#b9502a",
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
