import type { MetadataRoute } from "next";
import { siteDescription } from "@/data/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OSSGrid",
    short_name: "OSSGrid",
    description: siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#050506",
    theme_color: "#050506",
    categories: ["education", "developer"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
