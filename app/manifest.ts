import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Boos Studio",
    short_name: "Boos Studio",
    description: "Plan land, design a home and walk through your rooms in 3D.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f3f7ff",
    theme_color: "#2463e9",
    icons: [
      { src: "/boos-192.png", sizes: "192x192", type: "image/png" },
      { src: "/boos-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/boos-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
