import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Seed",
    short_name: "Seed",
    description: "Planta um interesse. Desenvolve uma competência. Cria algo com significado.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f2ea",
    theme_color: "#2e7d4f",
    lang: "pt-PT",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
