import type { MetadataRoute } from "next";
import { clubName } from "@/components/site/navigation";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: clubName,
    short_name: "RRS Badminton",
    description: "Pengelolaan latihan dan keuangan klub badminton",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#1252aa",
    theme_color: "#1252aa",
    icons: [
      {
        src: "/pwa-icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/pwa-icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/pwa-icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
