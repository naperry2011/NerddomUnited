import type { MetadataRoute } from "next";

// Only the landing page is for the public. Everything else is for members.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/$", disallow: "/" } };
}
