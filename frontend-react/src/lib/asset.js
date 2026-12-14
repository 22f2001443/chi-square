import site from "../data/site.yml";

const BASE = import.meta.env.BASE_URL;
const BLOB_BASE = site.blobBaseUrl?.replace(/\/+$/, "");
const BLOB_FOLDERS = new Set(site.blobFolders ?? []);

// Resolves an image path from src/data/*.yml: full URLs are kept as-is,
// paths in a folder listed in site.yml's blobFolders load from Vercel Blob,
// and anything else is a file in public/.
export function asset(path) {
  if (!path || /^(https?:)?\/\//.test(path)) return path;
  const clean = path.replace(/^\//, "");
  if (BLOB_BASE && BLOB_FOLDERS.has(clean.split("/")[0])) {
    return `${BLOB_BASE}/${clean.split("/").map(encodeURIComponent).join("/")}`;
  }
  return BASE + clean;
}
