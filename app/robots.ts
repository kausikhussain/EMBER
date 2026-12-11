import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: "https://kilnhouse-one-can-story-2026.ivory-goby-5911.chatgpt.site/sitemap.xml" };
}
