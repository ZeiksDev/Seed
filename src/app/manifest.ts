import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Seed",
    short_name: "Seed",
    description: "Planta um interesse. Desenvolve uma competência. Cria algo com significado.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f2ea",
    // Igual ao themeColor do layout (creme): a barra de estado não muda de cor ao instalar a app.
    theme_color: "#f5f2ea",
    lang: "pt-PT",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
