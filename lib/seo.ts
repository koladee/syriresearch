export type SitemapEntry = {
  path: string;
  changeFrequency:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  priority: string;
};

export const publicSitemapEntries: SitemapEntry[] = [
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

export function getSeoBaseUrl() {
  return (process.env.APP_URL || "https://syriresearch.com").replace(/\/$/, "");
}

