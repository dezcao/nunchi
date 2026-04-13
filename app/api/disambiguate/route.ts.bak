export const runtime = "edge"

export interface Candidate {
  name: string
  foundedYear?: string
  industry?: string
  location?: string
  website?: string
  description?: string
}

export async function POST(req: Request) {
  const formData = await req.formData()

  const companyName = formData.get("companyName") as string
  if (!companyName?.trim()) {
    return Response.json({ candidates: [] })
  }

  const industry = formData.get("industry") as string | null
  const foundedYear = formData.get("foundedYear") as string | null

  const contextHints: string[] = []
  if (industry) contextHints.push(`업종: ${industry}`)
  if (foundedYear) contextHints.push(`설립연도: ${foundedYear}`)
  const contextLine = contextHints.length > 0 ? `\n추가 단서: ${contextHints.join(", ")}` : ""

  const SYSTEM_PROMPT = `당신은 한국 법인 검색 도우미다.
입력된 회사명으로 한국 법인을 웹 검색하라.
동명·유사명 법인이 여럿이면 모두 포함하라.
검색은 1회만 수행하고 즉시 JSON을 반환하라. 추가 검색 금지.
반드시 JSON 배열만 반환하라. 설명 텍스트 없이 JSON만.

반환 형식:
[
  {
    "name": "정식 회사명",
    "foundedYear": "설립연도 (YYYY 형식, 없으면 생략)",
    "industry": "업종 (없으면 생략)",
    "location": "본사 소재지 (없으면 생략)",
    "website": "홈페이지 URL (없으면 생략)",
    "description": "한 줄 설명 (업종·규모·특이사항)"
  }
]

후보가 없으면 빈 배열 []을 반환하라.`

  const userMessage = `회사명: ${companyName}${contextLine}\n\n위 회사명으로 한국 법인을 검색해서 JSON 배열로 반환하라.`

  try {
    const apiRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        tools: [{ type: "web_search_20250305", name: "web_search" }],
        messages: [{ role: "user", content: userMessage }],
      }),
    })

    if (!apiRes.ok) {
      console.error("[disambiguate] Anthropic API 오류", apiRes.status, await apiRes.text())
      return Response.json({ candidates: [] })
    }

    const data = await apiRes.json() as { content: Array<{ type: string; text?: string }> }
    let text = ""
    for (const block of data.content) {
      if (block.type === "text") text += block.text ?? ""
    }

    const jsonMatch = text.match(/\[[\s\S]*\]/)
    if (!jsonMatch) return Response.json({ candidates: [] })

    const candidates: Candidate[] = JSON.parse(jsonMatch[0])
    return Response.json({ candidates })
  } catch (err) {
    console.error("[disambiguate] 예외", err)
    return Response.json({ candidates: [] })
  }
}
