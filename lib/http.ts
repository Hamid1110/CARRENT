/** Query string → plain object, e.g. ?q=bmw&page=2 → { q: "bmw", page: "2" }. Empty values are dropped. */
export function queryParams(request: Request): Record<string, string> {
  const out: Record<string, string> = {};
  new URL(request.url).searchParams.forEach((value, key) => {
    if (value !== "") out[key] = value;
  });
  return out;
}
