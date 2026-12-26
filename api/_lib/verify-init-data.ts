import { createHmac, timingSafeEqual } from "node:crypto";

export type TgUser = {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
};

function parseUser(initData: string): TgUser | null {
  const raw = new URLSearchParams(initData).get("user");
  if (!raw) return null;
  try {
    const u = JSON.parse(raw) as TgUser;
    return typeof u.id === "number" ? u : null;
  } catch {
    return null;
  }
}

function validHash(initData: string, botToken: string): boolean {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return false;
  params.delete("hash");
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
  const digest = createHmac("sha256", secret).update(dataCheckString).digest("hex");
  const a = Buffer.from(digest, "hex");
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function userFromInitData(initData: string, botToken: string | undefined): TgUser | null {
  if (!initData) return null;
  if (botToken && !validHash(initData, botToken)) return null;
  return parseUser(initData);
}
