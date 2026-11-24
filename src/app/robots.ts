import type { MetadataRoute } from "next";

// Only the landing page, the privacy page and the deletion steps are for the public. Everything else is for members.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: ["/$", "/privacy", "/account/delete"], disallow: "/" } };
}
