const ALIAS_OVERRIDES: Record<string, string> = {
  bgc: "bonifacio global city",
  qc: "quezon city",
  "q.c.": "quezon city",
  ncr: "metro manila",
  mm: "metro manila",
  "house and lot": "house & lot",
  "house & lot": "house & lot",
};

export function normalizeLocation(raw: string): string {
  let s = raw.toLowerCase().trim();
  for (const [abbr, full] of Object.entries(ALIAS_OVERRIDES)) {
    s = s.replace(new RegExp(`\\b${escapeRegex(abbr)}\\b`, "g"), full);
  }
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\w\s&]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function locationIncludes(normalized: string, term: string): boolean {
  const t = normalizeLocation(term);
  if (!t) return false;
  return normalized.includes(t);
}
