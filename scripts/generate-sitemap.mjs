import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const publicSitemapEntries = [
  { path: "/", changeFrequency: "weekly", priority: "1.0" },
  { path: "/about", changeFrequency: "monthly", priority: "0.8" },
  { path: "/services", changeFrequency: "monthly", priority: "0.9" },
  { path: "/experts", changeFrequency: "monthly", priority: "0.8" },
  { path: "/contact", changeFrequency: "monthly", priority: "0.8" },
  { path: "/intake", changeFrequency: "weekly", priority: "0.9" },
  { path: "/patient", changeFrequency: "monthly", priority: "0.6" },
  { path: "/compliance-privacy", changeFrequency: "yearly", priority: "0.4" },
  { path: "/terms-conditions", changeFrequency: "yearly", priority: "0.4" },
];

function getSeoBaseUrl() {
  return (process.env.APP_URL || "https://syriresearch.com").replace(/\/$/, "");
}

const root = process.cwd();
const publicDir = path.join(root, "public");
const sitemapPath = path.join(publicDir, "sitemap.xml");
const robotsPath = path.join(publicDir, "robots.txt");
const baseUrl = getSeoBaseUrl();
const lastModified = new Date().toISOString().slice(0, 10);

mkdirSync(publicDir, { recursive: true });

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicSitemapEntries
  .map(
    (entry) => `  <url>
    <loc>${baseUrl}${entry.path}</loc>
    <lastmod>${lastModified}</lastmod>
    <changefreq>${entry.changeFrequency}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;

writeFileSync(sitemapPath, sitemap, "utf8");
writeFileSync(robotsPath, robots, "utf8");

console.log(`Generated sitemap at ${sitemapPath}`);
console.log(`Generated robots.txt at ${robotsPath}`);
