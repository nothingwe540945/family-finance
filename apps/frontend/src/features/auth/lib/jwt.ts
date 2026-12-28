import type { JwtPayload } from "../types";

export function decodeJwtPayload(token: string): JwtPayload {
  const parts = token.split(".");

  if (parts.length !== 3) {
    throw new Error("Некорректный токен");
  }

  const payloadPart = parts[1];

  let base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");

  while (base64.length % 4 !== 0) {
    base64 += "=";
  }

  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  const json = new TextDecoder().decode(bytes);

  const data: unknown = JSON.parse(json);

  if (typeof data !== "object" || data === null) {
    throw new Error("Некорректный payload токена");
  }

  const payload = data as Record<string, unknown>;

  const isValid =
    typeof payload.sub === "string" &&
    typeof payload.email === "string" &&
    typeof payload.familyId === "string" &&
    (payload.role === "ADMIN" || payload.role === "MEMBER");

  if (!isValid) {
    throw new Error("Некорректный payload токена");
  }

  return data as JwtPayload;
}
