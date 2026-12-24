import { techIcons } from "@/designs/galaxy/icons/TechIcons";

/** Brand colours for tech names that have no icon in TechIcons. */
const extra: Record<string, string> = {
  grpc: "#2DA6B0",
  "framer motion": "#3D7BFF",
};

/** Match tech names to TechIcons by title, plus a few common aliases. */
const aliases: Record<string, string> = {
  html: "html5",
  "claude code": "claude",
  "ci/cd (github actions)": "githubactions",
};

const byName = new Map<string, string>();
for (const [slug, icon] of Object.entries(techIcons)) {
  byName.set(slug, icon.hex);
  byName.set(icon.title.toLowerCase(), icon.hex);
}

/** Official brand colour for a tech name ("Python" → blue), or undefined. */
export function techColor(name: string): string | undefined {
  const key = name.trim().toLowerCase();
  return extra[key] ?? byName.get(aliases[key] ?? key);
}
