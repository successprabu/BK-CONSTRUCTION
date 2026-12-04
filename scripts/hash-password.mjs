#!/usr/bin/env node
// Usage: npm run hash-password -- "your-strong-password"
// Prints a value for ADMIN_PASSWORD_HASH (same format as src/lib/auth.ts).
import crypto from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error('Usage: npm run hash-password -- "password-of-at-least-10-characters"');
  process.exit(1);
}
const N = 16384, r = 8, p = 1;
const salt = crypto.randomBytes(16);
const hash = crypto.scryptSync(password, salt, 64, { N, r, p, maxmem: 64 * 1024 * 1024 });
console.log(["scrypt", N, r, p, salt.toString("base64url"), hash.toString("base64url")].join(":"));
