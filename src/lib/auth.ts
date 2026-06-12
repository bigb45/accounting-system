const COOKIE_NAME = "accounting_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export { COOKIE_NAME, SESSION_DURATION_MS };

function getSecret() {
  return process.env.AUTH_SECRET ?? "dev-secret-change-me";
}

function encodePayload(username: string, exp: number) {
  return `${username}:${exp}`;
}

function decodePayload(payload: string) {
  const separatorIndex = payload.lastIndexOf(":");

  if (separatorIndex <= 0) {
    return null;
  }

  const username = payload.slice(0, separatorIndex);
  const exp = Number(payload.slice(separatorIndex + 1));

  if (!username || !Number.isFinite(exp)) {
    return null;
  }

  return { username, exp };
}

async function sign(payload: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload),
  );

  return Buffer.from(signature).toString("base64url");
}

async function verifySignature(payload: string, signature: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );

  try {
    return crypto.subtle.verify(
      "HMAC",
      key,
      Buffer.from(signature, "base64url"),
      new TextEncoder().encode(payload),
    );
  } catch {
    return false;
  }
}

export function isAuthConfigured() {
  return Boolean(process.env.AUTH_PASSWORD);
}

export function validateCredentials(username: string, password: string) {
  if (!isAuthConfigured()) {
    return process.env.NODE_ENV !== "production";
  }

  const expectedUsername = process.env.AUTH_USERNAME ?? "admin";
  const expectedPassword = process.env.AUTH_PASSWORD ?? "";

  return username === expectedUsername && password === expectedPassword;
}

export async function createSessionToken(username: string) {
  const exp = Date.now() + SESSION_DURATION_MS;
  const payload = encodePayload(username, exp);
  const signature = await sign(payload);

  return `${Buffer.from(payload).toString("base64url")}.${signature}`;
}

export async function verifySessionToken(token: string) {
  const [payloadPart, signature] = token.split(".");

  if (!payloadPart || !signature) {
    return null;
  }

  const payload = Buffer.from(payloadPart, "base64url").toString("utf8");
  const isValid = await verifySignature(payload, signature);

  if (!isValid) {
    return null;
  }

  const decoded = decodePayload(payload);

  if (!decoded || Date.now() > decoded.exp) {
    return null;
  }

  return { username: decoded.username };
}

export function getSessionFromCookieValue(cookieValue: string | undefined) {
  if (!cookieValue) {
    return null;
  }

  return verifySessionToken(cookieValue);
}
