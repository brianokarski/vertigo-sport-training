import crypto from "node:crypto";

function getKey(): Buffer {
  const b64 = process.env.TOKEN_ENCRYPTION_KEY_BASE64;
  if (!b64) {
    throw new Error(
      "Missing TOKEN_ENCRYPTION_KEY_BASE64. Create a 32-byte random key and base64-encode it."
    );
  }
  const key = Buffer.from(b64, "base64");
  if (key.length !== 32) {
    throw new Error("TOKEN_ENCRYPTION_KEY_BASE64 must decode to 32 bytes.");
  }
  return key;
}

export function encryptString(plain: string): string {
  const key = getKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64")}.${ciphertext.toString("base64")}.${tag.toString("base64")}`;
}

export function decryptString(enc: string): string {
  const key = getKey();
  const [ivB64, ctB64, tagB64] = enc.split(".");
  if (!ivB64 || !ctB64 || !tagB64) throw new Error("Invalid encrypted payload format.");
  const iv = Buffer.from(ivB64, "base64");
  const ct = Buffer.from(ctB64, "base64");
  const tag = Buffer.from(tagB64, "base64");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const plain = Buffer.concat([decipher.update(ct), decipher.final()]);
  return plain.toString("utf8");
}

