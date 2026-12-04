/**
 * Small helpers for private JSON files in the persistent data folder:
 * atomic writes (temp file + fsync + rename) serialised with an in-process queue and a lock file.
 * Used by the image library; enquiries have their own store with backups (lib/enquiries/store.ts).
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const queues = new Map<string, Promise<unknown>>();

async function lock(file: string): Promise<() => Promise<void>> {
  const lockPath = `${file}.lock`;
  await fs.mkdir(path.dirname(file), { recursive: true });
  const started = Date.now();
  for (;;) {
    try {
      const h = await fs.open(lockPath, "wx");
      await h.close();
      return () => fs.unlink(lockPath).catch(() => {});
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
      const st = await fs.stat(lockPath).catch(() => null);
      if (st && Date.now() - st.mtimeMs > 30_000) {
        await fs.unlink(lockPath).catch(() => {});
        continue;
      }
      if (Date.now() - started > 10_000) throw new Error("Storage is busy, try again");
      await sleep(25 + Math.random() * 50);
    }
  }
}

/** Run fn with exclusive access to `file` (in-process queue + cross-process lock). */
export function exclusive<T>(file: string, fn: () => Promise<T>): Promise<T> {
  const prev = queues.get(file) ?? Promise.resolve();
  const run = prev.then(async () => {
    const release = await lock(file);
    try {
      return await fn();
    } finally {
      await release();
    }
  });
  queues.set(file, run.catch(() => undefined));
  return run;
}

export async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    // keep a damaged file for inspection, continue with the previous copy if there is one
    const prevCopy = `${file}.previous`;
    try {
      return JSON.parse(await fs.readFile(prevCopy, "utf8")) as T;
    } catch {
      return fallback;
    }
  }
}

export async function writeJsonAtomic(file: string, data: unknown) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  const h = await fs.open(tmp, "w", 0o600);
  try {
    await h.writeFile(JSON.stringify(data, null, 2), "utf8");
    await h.sync();
  } finally {
    await h.close();
  }
  await fs.copyFile(file, `${file}.previous`).catch(() => {});
  await fs.rename(tmp, file);
}
