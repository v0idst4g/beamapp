import type { MetadataRoute } from "next";

/** Lets Beam be added to a phone's home screen or a desktop dock. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Beam",
    short_name: "Beam",
    description:
      "A page for each day: today's note, today's todos, and an assistant that reads both.",
    start_url: "/app",
    display: "standalone",
    background_color: "#0f0e0c",
    theme_color: "#0f0e0c",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
