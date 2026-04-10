export const COOKIE_NAME = "__session"
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7 // 7일

export type UserType = "unlimited" | "tester"

export interface AuthUser {
  id: string
  type: UserType
}

/**
 * AUTH_CREDENTIALS 환경 변수를 파싱한다.
 * 형식: "admin:password:unlimited,tester1:pass1:tester"
 */
export function parseCredentials(
  raw: string | undefined
): Map<string, { password: string; type: UserType }> {
  const map = new Map<string, { password: string; type: UserType }>()
  if (!raw?.trim()) return map
  for (const entry of raw.split(",")) {
    const parts = entry.trim().split(":")
    if (parts.length !== 3) continue
    const [id, password, typeRaw] = parts.map((p) => p.trim())
    const type: UserType = typeRaw === "unlimited" ? "unlimited" : "tester"
    if (id && password) map.set(id, { password, type })
  }
  return map
}

// ── HMAC (Web Crypto API — Edge 호환) ────────────────────────────

async function importKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  )
}

function bufferToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

async function signPayload(payload: string, secret: string): Promise<string> {
  const key = await importKey(secret)
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload))
  return bufferToHex(sig)
}

async function verifyPayload(payload: string, signature: string, secret: string): Promise<boolean> {
  const key = await importKey(secret)
  const sigBytes = Uint8Array.from(
    signature.match(/.{2}/g)!.map((h) => parseInt(h, 16))
  )
  return crypto.subtle.verify("HMAC", key, sigBytes, new TextEncoder().encode(payload))
}

// ── 세션 토큰 ────────────────────────────────────────────────────

/**
 * 서명된 세션 토큰을 생성한다.
 * 형식: base64url(id|type|timestamp).hexHmac
 */
export async function encodeSessionToken(user: AuthUser, secret: string): Promise<string> {
  const timestamp = Date.now().toString()
  const payload = `${user.id}|${user.type}|${timestamp}`
  const sig = await signPayload(payload, secret)
  const encoded = btoa(payload).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
  return `${encoded}.${sig}`
}

/**
 * 세션 토큰을 검증하고 AuthUser를 반환한다.
 * 위변조되었거나 만료된 경우 null 반환.
 */
export async function decodeSessionToken(
  token: string,
  secret: string,
  maxAgeSeconds = SESSION_DURATION_SECONDS
): Promise<AuthUser | null> {
  const dotIdx = token.lastIndexOf(".")
  if (dotIdx === -1) return null

  const encoded = token.slice(0, dotIdx)
  const sig = token.slice(dotIdx + 1)

  let decoded: string
  try {
    const b64 = encoded.replace(/-/g, "+").replace(/_/g, "/")
    decoded = atob(b64)
  } catch {
    return null
  }

  const parts = decoded.split("|")
  if (parts.length !== 3) return null
  const [id, typeRaw, timestampStr] = parts
  const type: UserType = typeRaw === "unlimited" ? "unlimited" : "tester"

  const ok = await verifyPayload(decoded, sig, secret)
  if (!ok) return null

  const ts = parseInt(timestampStr, 10)
  if (isNaN(ts) || Date.now() - ts > maxAgeSeconds * 1000) return null

  return { id, type }
}

// ── 쿠키 헬퍼 ────────────────────────────────────────────────────

export function makeSessionCookie(token: string): string {
  return [
    `${COOKIE_NAME}=${token}`,
    `Max-Age=${SESSION_DURATION_SECONDS}`,
    "Path=/",
    "HttpOnly",
    "Secure",
    "SameSite=Lax",
  ].join("; ")
}

export function clearSessionCookie(): string {
  return [
    `${COOKIE_NAME}=`,
    "Max-Age=0",
    "Path=/",
    "HttpOnly",
    "Secure",
    "SameSite=Lax",
  ].join("; ")
}

/**
 * Cookie 헤더 문자열에서 세션 토큰을 추출한다.
 */
export function getTokenFromCookieHeader(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null
  for (const part of cookieHeader.split(";")) {
    const eqIdx = part.indexOf("=")
    if (eqIdx === -1) continue
    const name = part.slice(0, eqIdx).trim()
    if (name === COOKIE_NAME) return part.slice(eqIdx + 1).trim()
  }
  return null
}
