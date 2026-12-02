import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dar El Khodra — دار الخضرة",
    short_name: "Dar El Khodra",
    description: "Légumes, fruits et poulet frais livrés chez vous.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f5",
    theme_color: "#2e7d32",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
