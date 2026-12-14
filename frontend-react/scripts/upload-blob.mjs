// Uploads folders of public/ to Vercel Blob, keeping their paths, so that
// public/Posters/S01P01/001.png becomes <store>/Posters/S01P01/001.png.
//
//   npm run upload-blob -- Posters             upload public/Posters
//   npm run upload-blob -- Posters --dry-run   list what would be uploaded
//
// Needs BLOB_READ_WRITE_TOKEN, from Vercel → Storage → your Blob store, either
// in the environment or in frontend-react/.env.local (never commit it). Re-running overwrites files with the same path. When it
// reports no failures, add the folder to blobFolders in src/data/site.yml.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const folders = args.filter((a) => !a.startsWith("--"));

if (!folders.length) {
  console.error("Name at least one folder of public/, e.g. npm run upload-blob -- Posters");
  process.exit(1);
}
if (!dryRun && !process.env.BLOB_READ_WRITE_TOKEN) {
  console.error("Set BLOB_READ_WRITE_TOKEN first (or pass --dry-run).");
  process.exit(1);
}

async function* files(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* files(full);
    else yield full;
  }
}

const { put } = dryRun ? {} : await import("@vercel/blob");
let failed = 0;
for (const folder of folders) {
  const root = path.join(PUBLIC, folder);
  if (!root.startsWith(PUBLIC + path.sep)) {
    console.error(`Skipping ${folder}: not inside public/`);
    failed++;
    continue;
  }
  for await (const file of files(root)) {
    const pathname = path.relative(PUBLIC, file).split(path.sep).join("/");
    if (dryRun) {
      console.log(pathname);
      continue;
    }
    try {
      const blob = await put(pathname, await readFile(file), {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
      });
      console.log(`ok    ${blob.url}`);
    } catch (err) {
      failed++;
      console.error(`FAIL  ${pathname}: ${err.message}`);
    }
  }
}
if (failed) {
  console.error(`${failed} failed. Fix and re-run before adding the folder to blobFolders.`);
  process.exit(1);
}
