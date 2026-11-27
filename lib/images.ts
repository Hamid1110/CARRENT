/** Builds an Unsplash image URL (photos are free to use under the Unsplash licence). */
export function unsplash(id: string, width = 1200): string {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;
}

/**
 * Pictures uploaded in the admin page are data: URLs (or any other link the admin pastes).
 * Next's image optimiser only accepts hosts listed in next.config.ts, so those skip it.
 */
export function skipOptimizer(src: string): boolean {
  return !src.startsWith("https://images.unsplash.com/");
}
