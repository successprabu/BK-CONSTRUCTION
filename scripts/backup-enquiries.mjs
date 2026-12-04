#!/usr/bin/env node
// Manual backup: copies ENQUIRY_DATA_DIR/enquiries.json to ENQUIRY_DATA_DIR/backups/ with a timestamp.
// Usage: ENQUIRY_DATA_DIR=/home/data/bk-construction npm run backup-enquiries
import { promises as fs } from "node:fs";
import path from "node:path";

const dir = path.resolve(process.env.ENQUIRY_DATA_DIR || "data");
const src = path.join(dir, "enquiries.json");
const dest = path.join(dir, "backups", `enquiries-${new Date().toISOString().slice(0, 10)}-manual-${Date.now()}.json`);
try {
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.copyFile(src, dest);
  console.log(`Backed up to ${dest}`);
} catch (err) {
  console.error(err.code === "ENOENT" ? `No enquiries file at ${src}` : err);
  process.exit(1);
}
