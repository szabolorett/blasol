/** Resolve a public/images path for dev and GitHub Pages (/blasol/). */
export function assetUrl(path) {
  const normalized = path.startsWith('/') ? path.slice(1) : path
  return `${import.meta.env.BASE_URL}${normalized}`
}
