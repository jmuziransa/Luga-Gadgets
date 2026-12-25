import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Luga Gadgets",
    short_name: "Luga",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0b1b36",
    icons: [{ src: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  };
}
