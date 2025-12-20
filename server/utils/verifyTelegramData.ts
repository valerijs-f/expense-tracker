import crypto from "node:crypto";

// SPKI wrapper for raw Ed25519 public key bytes (32 bytes).
// DER prefix: SEQUENCE { SEQUENCE { OID 1.3.101.112 } BIT STRING <32 bytes> }
function ed25519SpkiFromRawPublicKey(raw32: Buffer) {
  const prefix = Buffer.from("302a300506032b6570032100", "hex");
  return Buffer.concat([prefix, raw32]);
}

function base64urlToBuffer(s: string) {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const b64 = (s + pad).replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(b64, "base64");
}

export type VerifiedTelegramInitData = {
  authDate: number;
  user?: unknown; // user is JSON in initData
  params: Record<string, string>;
};

export function verifyTelegramInitDataThirdParty(opts: {
  initData: string;
  botId: string;
  tgPublicKey: string;
  maxAgeSeconds: number;
}): VerifiedTelegramInitData {
  const {
    initData,
    botId,
    tgPublicKey,
    maxAgeSeconds,
  } = opts;

  const params = new URLSearchParams(initData);

  const signatureB64Url = params.get("signature");
  if (!signatureB64Url) throw new Error("Missing signature");

  const authDateStr = params.get("auth_date");
  if (!authDateStr) throw new Error("Missing auth_date");
  const authDate = Number(authDateStr);
  if (!Number.isFinite(authDate)) throw new Error("Invalid auth_date");

  const now = Math.floor(Date.now() / 1000);
  if (now - authDate > maxAgeSeconds) throw new Error("auth_date too old");

  // Build data-check-string
  // Exclude hash + signature (per your doc)
  params.delete("hash");
  params.delete("signature");

  const entries = [...params.entries()].sort(([a], [b]) => a.localeCompare(b));
  const kvLines = entries.map(([k, v]) => `${k}=${v}`).join("\n");
  const dataCheckString = `${botId}:WebAppData\n${kvLines}`;

  const rawPub = Buffer.from(tgPublicKey, "hex"); // 32 bytes
  const spkiDer = ed25519SpkiFromRawPublicKey(rawPub);
  const publicKey = crypto.createPublicKey({ key: spkiDer, format: "der", type: "spki" });

  // Verify signature (Ed25519 uses "null" digest in Node crypto)
  const sig = base64urlToBuffer(signatureB64Url);
  const ok = crypto.verify(null, Buffer.from(dataCheckString, "utf8"), publicKey, sig);
  if (!ok) throw new Error("Bad signature");

  // Return parsed params (including original user JSON if present)
  const originalParams = Object.fromEntries(new URLSearchParams(initData).entries());
  const user = originalParams.user ? JSON.parse(originalParams.user) : undefined;

  return { authDate, user, params: originalParams };
}
