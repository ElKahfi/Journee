import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Encrypted file storage for CVs (D18). Files live in web/storage/ (git-ignored, never served),
// encrypted with AES-256-GCM. Key = SHA-256 of CV_ENCRYPTION_KEY (or AUTH_SECRET as fallback).

const ROOT = path.join(process.cwd(), "storage");

function key(): Buffer {
  const secret = process.env.CV_ENCRYPTION_KEY || process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") throw new Error("CV_ENCRYPTION_KEY is not set");
    return createHash("sha256").update("dev-only-cv-key-change-me").digest();
  }
  return createHash("sha256").update(secret).digest();
}

export function saveEncrypted(storageKey: string, data: Buffer) {
  const file = path.join(ROOT, storageKey);
  mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(data), cipher.final()]);
  writeFileSync(file, Buffer.concat([iv, cipher.getAuthTag(), body]), { mode: 0o600 });
}

export function readDecrypted(storageKey: string): Buffer {
  const raw = readFileSync(path.join(ROOT, storageKey));
  const decipher = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]);
}

export function deleteStored(storageKey: string) {
  rmSync(path.join(ROOT, storageKey), { force: true });
}

/** Writes a short-lived plain copy in a private temp folder, runs fn, then deletes it. */
export async function withTempPlainFile<T>(data: Buffer, ext: string, fn: (file: string) => Promise<T>): Promise<T> {
  const dir = path.join(tmpdir(), "journee-cv", randomBytes(8).toString("hex"));
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const file = path.join(dir, `cv${ext}`);
  writeFileSync(file, data, { mode: 0o600 });
  try {
    return await fn(file);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
