/** Format large numbers with K/M suffixes */
export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

/** Convert date string to YYYY-MM-DD. Accepts both YYYYMMDD and YYYY-MM-DD. */
export function formatDate(yyyymmdd: string): string {
  if (!yyyymmdd) return yyyymmdd;
  if (yyyymmdd.length === 10 && yyyymmdd[4] === "-") return yyyymmdd; // already YYYY-MM-DD
  if (yyyymmdd.length === 8) {
    return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;
  }
  return yyyymmdd;
}

/** Slugify a commodity name for use in URLs */
export function slugify(name: string): string {
  return encodeURIComponent(name);
}

/** Un-slugify a URL param back to original name */
export function unslugify(slug: string): string {
  return decodeURIComponent(slug);
}
