/**
 * Car photos are stored in the project at public/images/cars/<photo id>.jpg
 * (originally downloaded from Unsplash, free to use under the Unsplash licence),
 * so the hosted site never depends on another server for its pictures.
 */
export function carPhoto(id: string): string {
  return `/images/cars/${id}.jpg`;
}

/**
 * Pictures uploaded in the admin page are data: URLs (or any other link the admin pastes).
 * Next's image optimiser only accepts our own files and hosts listed in next.config.ts,
 * so anything else skips it.
 */
export function skipOptimizer(src: string): boolean {
  return !(src.startsWith("/images/") || src.startsWith("https://images.unsplash.com/"));
}
