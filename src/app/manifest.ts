import type { MetadataRoute } from "next";

// Lets learners "Add to Home Screen" and open the coach like an app, with The Giving Well icon.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Giving Well Du'a & Greetings Coach",
    short_name: "Du'a Coach",
    description: "Practise du'as, the athan and prayer out loud, with gentle pronunciation tips. Free, no account.",
    start_url: "/?utm_source=homescreen",
    display: "standalone",
    background_color: "#f5f2eb",
    theme_color: "#1a3324",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
