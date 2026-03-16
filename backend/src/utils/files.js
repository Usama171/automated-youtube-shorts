import fs from "fs-extra";
import path from "path";

export async function ensureDirs(...dirs) {
  for (const dir of dirs) {
    await fs.ensureDir(dir);
  }
}

export function safeFileName(input) {
  return String(input)
    .replace(/[^a-zA-Z0-9-_ ]/g, "")
    .trim()
    .replace(/\s+/g, "_")
    .toLowerCase();
}

export function join(...parts) {
  return path.join(...parts);
}
