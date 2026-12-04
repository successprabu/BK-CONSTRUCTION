/**
 * Private, persistent enquiry storage in a single JSON file.
 *
 * - Lives in ENQUIRY_DATA_DIR (default ./data), never under /public, never committed.
 * - Writes are atomic: write to a temp file, fsync, then rename over the original.
 * - Writes are serialised in-process (promise queue) and across processes (lock file),
 *   so concurrent submissions cannot corrupt or lose each other.
 * - The previous version is kept as backups/enquiries.previous.json before every write,
 *   a dated backup is kept once per day (ENQUIRY_BACKUP_KEEP days, default 30),
 *   and a corrupt file is moved aside and recovered from the newest backup.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import os from "node:os";
import type { Enquiry, EnquiryInput, EnquiryStatus } from "./types";

type StoreFile = { version: 1; enquiries: Enquiry[] };

/**
 * Where enquiries live. ENQUIRY_DATA_DIR wins. Otherwise, in production, a folder in the hosting
 * account's home directory — outside the app folder, which hosts such as Hostinger replace on every
 * deploy. In development, ./data in the project (git-ignored).
 */
export function dataDir() {
  if (process.env.ENQUIRY_DATA_DIR) return path.resolve(process.env.ENQUIRY_DATA_DIR);
  if (process.env.NODE_ENV === "production") return path.join(os.homedir(), "bk-construction-data");
  return path.join(process.cwd(), "data");
}

/** True when enquiries would be written inside the deployed app folder and lost on the next deploy. */
export function storageAtRisk(): boolean {
  const rel = path.relative(process.cwd(), dataDir());
  return process.env.NODE_ENV === "production" && !rel.startsWith("..") && !path.isAbsolute(rel);
}
const filePath = () => path.join(dataDir(), "enquiries.json");
const lockPath = () => path.join(dataDir(), "enquiries.json.lock");
const backupDir = () => path.join(dataDir(), "backups");
const backupKeep = () => Math.max(1, Number(process.env.ENQUIRY_BACKUP_KEEP) || 30);

const PREVIOUS = "enquiries.previous.json";
const LOCK_STALE_MS = 30_000;
const LOCK_TIMEOUT_MS = 10_000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function acquireFileLock(): Promise<() => Promise<void>> {
  await fs.mkdir(dataDir(), { recursive: true });
  const started = Date.now();
  for (;;) {
    try {
      const handle = await fs.open(lockPath(), "wx");
      await handle.writeFile(`${process.pid} ${new Date().toISOString()}`);
      await handle.close();
      return async () => {
        await fs.unlink(lockPath()).catch(() => {});
      };
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
      const stat = await fs.stat(lockPath()).catch(() => null);
      if (stat && Date.now() - stat.mtimeMs > LOCK_STALE_MS) {
        await fs.unlink(lockPath()).catch(() => {});
        continue;
      }
      if (Date.now() - started > LOCK_TIMEOUT_MS) throw new Error("Enquiry store is busy, try again");
      await sleep(25 + Math.random() * 50);
    }
  }
}

let queue: Promise<unknown> = Promise.resolve();
/** Run fn with exclusive access to the store (in-process queue + cross-process lock). */
function exclusive<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const release = await acquireFileLock();
    try {
      return await fn();
    } finally {
      await release();
    }
  });
  queue = run.catch(() => undefined);
  return run;
}

async function readRaw(): Promise<StoreFile> {
  let text: string;
  try {
    text = await fs.readFile(filePath(), "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return { version: 1, enquiries: [] };
    throw err;
  }
  try {
    const parsed = JSON.parse(text) as StoreFile;
    if (!Array.isArray(parsed.enquiries)) throw new Error("bad shape");
    return parsed;
  } catch {
    // Keep the damaged file for inspection and recover from the newest backup.
    const aside = filePath().replace(/\.json$/, `.corrupt-${Date.now()}.json`);
    await fs.rename(filePath(), aside).catch(() => {});
    const backups = [PREVIOUS, ...(await listBackups()).reverse()];
    for (const b of backups) {
      try {
        const parsed = JSON.parse(await fs.readFile(path.join(backupDir(), b), "utf8")) as StoreFile;
        if (Array.isArray(parsed.enquiries)) return parsed;
      } catch {
        /* try older backup */
      }
    }
    throw new Error(`Enquiry file was unreadable and moved to ${aside}; no valid backup found`);
  }
}

async function writeAtomic(data: StoreFile) {
  await fs.mkdir(dataDir(), { recursive: true });
  const tmp = `${filePath()}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  const handle = await fs.open(tmp, "w", 0o600);
  try {
    await handle.writeFile(JSON.stringify(data, null, 2), "utf8");
    await handle.sync();
  } finally {
    await handle.close();
  }
  // keep the last good version so a damaged file loses at most one write
  await fs.mkdir(backupDir(), { recursive: true });
  await fs.copyFile(filePath(), path.join(backupDir(), PREVIOUS)).catch(() => {});
  await fs.rename(tmp, filePath());
  await dailyBackup();
}

async function listBackups(): Promise<string[]> {
  const names = await fs.readdir(backupDir()).catch(() => [] as string[]);
  return names.filter((n) => /^enquiries-\d{4}-\d{2}-\d{2}.*\.json$/.test(n)).sort();
}

async function dailyBackup() {
  const day = new Date().toISOString().slice(0, 10);
  const name = `enquiries-${day}.json`;
  const existing = await listBackups();
  if (existing.includes(name)) return;
  await createBackup(name);
}

/** Copy the current file into backups/. Also used by scripts/backup-enquiries.mjs. */
export async function createBackup(name?: string): Promise<string | null> {
  await fs.mkdir(backupDir(), { recursive: true });
  const target = path.join(backupDir(), name ?? `enquiries-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  try {
    await fs.copyFile(filePath(), target);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
  const all = await listBackups();
  for (const old of all.slice(0, Math.max(0, all.length - backupKeep()))) {
    await fs.unlink(path.join(backupDir(), old)).catch(() => {});
  }
  return target;
}

function newId(existing: Set<string>) {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (;;) {
    const bytes = crypto.randomBytes(5);
    const suffix = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
    const id = `BK-${day}-${suffix}`;
    if (!existing.has(id)) return id;
  }
}

// ---------------- public API ----------------

export async function listEnquiries(): Promise<Enquiry[]> {
  const { enquiries } = await readRaw();
  return [...enquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getEnquiry(id: string): Promise<Enquiry | undefined> {
  const { enquiries } = await readRaw();
  return enquiries.find((e) => e.id === id);
}

export function addEnquiry(input: EnquiryInput): Promise<Enquiry> {
  return exclusive(async () => {
    const data = await readRaw();
    const now = new Date().toISOString();
    const enquiry: Enquiry = {
      ...input,
      id: newId(new Set(data.enquiries.map((e) => e.id))),
      status: "new",
      remarks: [],
      createdAt: now,
      updatedAt: now,
    };
    data.enquiries.push(enquiry);
    await writeAtomic(data);
    return enquiry;
  });
}

export function updateEnquiry(
  id: string,
  change: { status?: EnquiryStatus; remark?: string },
): Promise<Enquiry | undefined> {
  return exclusive(async () => {
    const data = await readRaw();
    const enquiry = data.enquiries.find((e) => e.id === id);
    if (!enquiry) return undefined;
    const now = new Date().toISOString();
    if (change.status) enquiry.status = change.status;
    if (change.remark) enquiry.remarks.push({ at: now, text: change.remark });
    enquiry.updatedAt = now;
    await writeAtomic(data);
    return enquiry;
  });
}

export function countByStatus(enquiries: Enquiry[]) {
  const counts = { total: enquiries.length, new: 0, contacted: 0, "in-progress": 0, closed: 0 };
  for (const e of enquiries) counts[e.status]++;
  return counts;
}
