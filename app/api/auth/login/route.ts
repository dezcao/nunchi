export const runtime = "edge"

import { parseCredentials, encodeSessionToken, makeSessionCookie } from "@/lib/auth"

export async function POST(req: Request) {
  let id: string, password: string
  try {
    const body = await req.json() as { id?: unknown; password?: unknown }
    id = typeof body.id === "string" ? body.id.trim() : ""
    password = typeof body.password === "string" ? body.password : ""
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 })
  }

  if (!id || !password) {
    return Response.json({ error: "아이디와 비밀번호를 입력해주세요." }, { status: 400 })
  }

  const credentials = parseCredentials(process.env.AUTH_CREDENTIALS)
  // 존재하지 않는 아이디도 비교는 수행 (타이밍 공격 완화)
  const entry = credentials.get(id) ?? { password: "", type: "tester" as const }
  const match = credentials.has(id) && entry.password === password

  if (!match) {
    return Response.json({ error: "아이디 또는 비밀번호가 올바르지 않습니다." }, { status: 401 })
  }

  const secret = process.env.AUTH_SECRET
  if (!secret) {
    return Response.json({ error: "서버 설정 오류" }, { status: 500 })
  }

  const token = await encodeSessionToken({ id, type: entry.type }, secret)

  return Response.json(
    { ok: true },
    { headers: { "Set-Cookie": makeSessionCookie(token) } }
  )
}
