"use client"

import { useCallback, useRef, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { S0Basic } from "./_components/s0-basic"
import { S1Scale } from "./_components/s1-scale"
import { S2Turnover } from "./_components/s2-turnover"
import { S3Growth } from "./_components/s3-growth"
import { S5Awards } from "./_components/s5-awards"
import { S6Overseas } from "./_components/s6-overseas"
import { S7Insider } from "./_components/s7-insider"

const TABS = [
  { value: "s0", label: "기본 정보" },
  { value: "s1", label: "규모·매출" },
  { value: "s2", label: "인력 회전" },
  { value: "s3", label: "재무·성장성" },
  { value: "s5", label: "수상·실적" },
  { value: "s6", label: "해외사업" },
  { value: "s7", label: "내부자" },
]

type Screenshot = { file: File; url: string }

type Candidate = {
  name: string
  foundedYear?: string
  industry?: string
  location?: string
  website?: string
  description?: string
}

async function logout() {
  await fetch("/api/auth/logout", { method: "POST" })
  window.location.href = "/login"
}

export default function Home() {
  const formRef = useRef<HTMLFormElement>(null)
  const pendingFdRef = useRef<FormData | null>(null)

  // 폼 상태
  const [companyName, setCompanyName] = useState("")
  const [industry, setIndustry] = useState("")
  const [stabilityGrade, setStabilityGrade] = useState("")
  const [fundingRound, setFundingRound] = useState("")
  const [allowWebSearch, setAllowWebSearch] = useState(false)
  const [activeTab, setActiveTab] = useState(TABS[0].value)
  const [screenshotsS0, setScreenshotsS0] = useState<Screenshot[]>([])
  const [screenshotsS1, setScreenshotsS1] = useState<Screenshot[]>([])
  const [screenshotsS2, setScreenshotsS2] = useState<Screenshot[]>([])
  const [screenshotsS3, setScreenshotsS3] = useState<Screenshot[]>([])
  const [screenshotsS5, setScreenshotsS5] = useState<Screenshot[]>([])
  const [screenshotsS6, setScreenshotsS6] = useState<Screenshot[]>([])

  // 동명이인 disambiguation 상태
  const [candidates, setCandidates] = useState<Candidate[] | null>(null)
  const [isDisambiguating, setIsDisambiguating] = useState(false)

  // 결과 상태
  const [isPending, setIsPending] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dismissed, setDismissed] = useState(false)

  const tabIdx = TABS.findIndex((t) => t.value === activeTab)
  const goPrev = () => tabIdx > 0 && setActiveTab(TABS[tabIdx - 1].value)
  const goNext = () => tabIdx < TABS.length - 1 && setActiveTab(TABS[tabIdx + 1].value)

  const allScreenshots = [
    ...screenshotsS0, ...screenshotsS1, ...screenshotsS2,
    ...screenshotsS3, ...screenshotsS5, ...screenshotsS6,
  ]
  const showResult = !dismissed && (isPending || result !== null || error !== null)

  const runAnalysis = useCallback(async (fd: FormData) => {
    setIsPending(true)
    setResult(null)
    setError(null)
    setDismissed(false)

    try {
      const res = await fetch("/api/analyze", { method: "POST", body: fd })
      if (!res.ok) {
        const bodyText = await res.text().catch(() => "")
        console.error("[analyze] HTTP", res.status, bodyText)
        try {
          const body = JSON.parse(bodyText) as { message?: string }
          setError(body.message || `오류 ${res.status}: 서버 오류`)
        } catch {
          setError(bodyText || `오류 ${res.status}: 서버 오류`)
        }
        return
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let accumulated = ""

      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value, { stream: true })
          accumulated += chunk
          if (!accumulated.startsWith("__ERROR__")) setResult(accumulated)
        }
      } catch (streamErr) {
        console.error("[analyze] 스트림 읽기 오류", streamErr)
        setResult(null)
        setError("분석 중 연결이 끊겼습니다. 잠시 후 다시 시도해 주세요.")
        return
      }

      if (accumulated.startsWith("__ERROR__")) {
        setResult(null)
        try {
          const { message } = JSON.parse(accumulated.slice("__ERROR__".length)) as { type: string; message: string }
          setError(message || "서버 오류가 발생했습니다.")
        } catch {
          setError("서버 오류가 발생했습니다.")
        }
      } else if (!accumulated) {
        setResult(null)
        setError("서버에서 응답이 없었습니다. 잠시 후 다시 시도해 주세요.")
      }
    } catch (err) {
      console.error("[analyze] 네트워크 오류", err)
      setError("네트워크 오류가 발생했습니다.")
    } finally {
      setIsPending(false)
    }
  }, [])

  const handleCandidateSelect = useCallback((candidate: Candidate | null) => {
    const fd = pendingFdRef.current
    if (!fd) return
    setCandidates(null)
    pendingFdRef.current = null
    if (candidate) fd.set("confirmedCompany", JSON.stringify(candidate))
    runAnalysis(fd)
  }, [runAnalysis])

  const handleSubmit = useCallback(async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!companyName.trim()) {
      setError("회사명은 필수 항목입니다.")
      setDismissed(false)
      return
    }

    const fd = new FormData(e.currentTarget)
    // 탭 언마운트로 DOM에 없을 수 있는 Select 값은 명시적으로 추가
    fd.set("companyName", companyName)
    if (industry) fd.set("industry", industry)
    if (stabilityGrade) fd.set("stabilityGrade", stabilityGrade)
    if (fundingRound) fd.set("fundingRound", fundingRound)
    allScreenshots.forEach((s, i) => fd.append(`screenshot_${i}`, s.file))

    // 웹 검색 ON + 특정 단서 없음 → disambiguation
    if (allowWebSearch) {
      const hasIdentifier = fd.get("website") || fd.get("bizNumber")
      if (!hasIdentifier) {
        setIsDisambiguating(true)
        setError(null)
        try {
          const res = await fetch("/api/disambiguate", { method: "POST", body: fd })
          const body = await res.json() as { candidates: Candidate[]; error?: string; message?: string }
          if (!res.ok) {
            setIsDisambiguating(false)
            setError(body.message || `오류 ${res.status}: 서버 오류`)
            setDismissed(false)
            return
          }
          const found = body.candidates
          if (found.length > 1) {
            pendingFdRef.current = fd
            setCandidates(found)
            setIsDisambiguating(false)
            return
          }
          if (found.length === 1) fd.set("confirmedCompany", JSON.stringify(found[0]))
        } catch (err) {
          console.error("[disambiguate] 오류 — 그냥 분석 진행", err)
        } finally {
          setIsDisambiguating(false)
        }
      }
    }

    runAnalysis(fd)
  }, [companyName, industry, stabilityGrade, fundingRound, allowWebSearch, allScreenshots, runAnalysis])

  // ── 결과 화면 ──
  if (showResult) {
    return (
      <div className="flex h-screen flex-col bg-white dark:bg-zinc-950">
        <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-6 py-3 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => { setDismissed(true); setActiveTab(TABS[0].value) }}
            className="text-sm font-bold text-zinc-900 dark:text-zinc-100 hover:opacity-60 transition-opacity"
          >
            Nunchi
          </button>
          <div className="flex items-center gap-2">
            {result && !isPending && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const blob = new Blob([result], { type: "text/plain;charset=utf-8" })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement("a")
                  a.href = url
                  a.download = `${companyName || "진단결과"}_nunchi.txt`
                  a.click()
                  URL.revokeObjectURL(url)
                }}
              >
                다운로드
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() => setDismissed(true)}
            >
              다시 분석
            </Button>
            <Button variant="ghost" size="sm" onClick={logout}>
              로그아웃
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-auto px-6 py-10">
          <div className="mx-auto w-full max-w-2xl">
            {isPending && result === null ? (
              <div className="flex flex-col gap-3 animate-pulse">
                <div className="h-3 w-1/4 rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-3 w-full rounded bg-zinc-100 dark:bg-zinc-800/60" />
                <div className="h-3 w-full rounded bg-zinc-100 dark:bg-zinc-800/60" />
                <div className="h-3 w-3/4 rounded bg-zinc-100 dark:bg-zinc-800/60" />
                <div className="mt-4 h-3 w-1/3 rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-3 w-full rounded bg-zinc-100 dark:bg-zinc-800/60" />
                <div className="h-3 w-5/6 rounded bg-zinc-100 dark:bg-zinc-800/60" />
              </div>
            ) : (
              <>
                {companyName && (
                  <p className="mb-6 text-xs text-zinc-400">{companyName} 진단 결과</p>
                )}
                {error && <p className="text-sm text-red-500">{error}</p>}
                <div className="text-sm leading-7 whitespace-pre-wrap text-zinc-800 dark:text-zinc-200">
                  {result}
                </div>
                {isPending && (
                  <span className="mt-1 inline-block h-4 w-0.5 animate-pulse bg-zinc-400" />
                )}
              </>
            )}
          </div>
        </main>
      </div>
    )
  }

  // ── disambiguation 로딩 ──
  if (isDisambiguating) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-white dark:bg-zinc-950 gap-3">
        <div className="flex flex-col gap-3 animate-pulse w-64">
          <div className="h-3 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-full rounded bg-zinc-100 dark:bg-zinc-800/60" />
          <div className="h-3 w-5/6 rounded bg-zinc-100 dark:bg-zinc-800/60" />
        </div>
        <p className="text-xs text-zinc-400">동명 법인 확인 중…</p>
      </div>
    )
  }

  // ── 후보 선택 화면 ──
  if (candidates !== null) {
    return (
      <div className="flex h-screen flex-col bg-white dark:bg-zinc-950">
        <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-6 py-3 dark:border-zinc-800">
          <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Nunchi</span>
          <Button variant="outline" size="sm" onClick={() => { setCandidates(null); pendingFdRef.current = null }}>
            취소
          </Button>
        </header>
        <main className="flex-1 overflow-auto px-6 py-8">
          <div className="mx-auto w-full max-w-2xl">
            <p className="mb-1 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              동명 법인이 여러 개 검색됐습니다. 분석할 회사를 선택하세요.
            </p>
            <p className="mb-6 text-xs text-zinc-400">
              선택 시 해당 회사를 타깃으로 분석을 시작합니다.
            </p>
            <div className="flex flex-col gap-3">
              {candidates.map((c, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleCandidateSelect(c)}
                  className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-left transition-colors hover:border-zinc-400 hover:bg-white dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
                >
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{c.name}</p>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-zinc-500">
                    {c.foundedYear && <span>{c.foundedYear}년 설립</span>}
                    {c.industry && <span>{c.industry}</span>}
                    {c.location && <span>{c.location}</span>}
                    {c.website && <span className="truncate max-w-xs">{c.website}</span>}
                  </div>
                  {c.description && (
                    <p className="mt-1 text-xs text-zinc-400">{c.description}</p>
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleCandidateSelect(null)}
                className="rounded-lg border border-dashed border-zinc-300 p-4 text-left text-xs text-zinc-400 transition-colors hover:border-zinc-400 hover:text-zinc-600 dark:border-zinc-700 dark:hover:border-zinc-500"
              >
                입력 정보로 직접 진행 (회사 미선택)
              </button>
            </div>
          </div>
        </main>
      </div>
    )
  }

  // ── 폼 화면 ──
  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="flex h-screen flex-col bg-zinc-50 dark:bg-black overflow-hidden"
    >
      <header className="shrink-0 border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {/* 브랜드 행: 모바일에서 Nunchi + 로그아웃 양끝 배치 */}
          <div className="flex items-center justify-between sm:block">
            <button
              type="button"
              onClick={() => setActiveTab(TABS[0].value)}
              className="text-sm font-bold text-zinc-900 dark:text-zinc-100 hover:opacity-60 transition-opacity"
            >
              Nunchi
            </button>
            <span className="hidden sm:inline ml-3 text-xs text-zinc-400">비상장 스타트업·중소기업을 위한 관찰 도구</span>
            <Button type="button" variant="ghost" size="sm" onClick={logout} className="sm:hidden">
              로그아웃
            </Button>
          </div>
          {/* 액션 행: AI 웹 검색 + 진단 시작 (+ 데스크톱 로그아웃) */}
          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer select-none items-center gap-1.5 text-xs text-zinc-500">
              <input
                type="checkbox"
                name="webSearch"
                value="true"
                checked={allowWebSearch}
                onChange={(e) => setAllowWebSearch(e.target.checked)}
                className="rounded"
              />
              AI 웹 검색
            </label>
            <Button type="submit" disabled={isPending} size="sm">
              진단 시작
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={logout} className="hidden sm:inline-flex">
              로그아웃
            </Button>
          </div>
        </div>
        {allowWebSearch && (
          <p className="mt-1.5 text-xs text-amber-600 dark:text-amber-400">
            웹 검색 활성화 시 응답이 느려지고 결과가 부정확해질 수 있습니다.
          </p>
        )}
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-1 flex-col overflow-hidden">
        {/* 데스크톱: line 탭 */}
        <div className="hidden sm:block shrink-0 border-b border-zinc-200 bg-white px-6 dark:border-zinc-800 dark:bg-zinc-950">
          <TabsList variant="line" className="w-full justify-start gap-0 rounded-none bg-transparent p-0">
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className="rounded-none px-3 py-2.5 text-xs">
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* 모바일: 스텝 네비게이터 */}
        <div className="sm:hidden shrink-0 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between px-4 py-2.5">
            <button
              type="button"
              onClick={goPrev}
              disabled={tabIdx === 0}
              className="flex items-center justify-center rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 disabled:opacity-30 dark:hover:bg-zinc-800"
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-4" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {TABS[tabIdx].label}
              </span>
              <span className="text-xs text-zinc-400">
                {tabIdx + 1} / {TABS.length}
              </span>
            </div>
            <button
              type="button"
              onClick={goNext}
              disabled={tabIdx === TABS.length - 1}
              className="flex items-center justify-center rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 disabled:opacity-30 dark:hover:bg-zinc-800"
            >
              <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
            </button>
          </div>
          <div className="h-0.5 bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-full bg-zinc-800 transition-all duration-300 dark:bg-zinc-200"
              style={{ width: `${((tabIdx + 1) / TABS.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto px-6 py-6 flex flex-col items-center">
          <TabsContent value="s0">
            <S0Basic companyName={companyName} onCompanyNameChange={setCompanyName} industry={industry} onIndustryChange={setIndustry} screenshots={screenshotsS0} onScreenshotsChange={setScreenshotsS0} />
          </TabsContent>
          <TabsContent value="s1">
            <S1Scale screenshots={screenshotsS1} onScreenshotsChange={setScreenshotsS1} />
          </TabsContent>
          <TabsContent value="s2">
            <S2Turnover screenshots={screenshotsS2} onScreenshotsChange={setScreenshotsS2} />
          </TabsContent>
          <TabsContent value="s3">
            <S3Growth screenshots={screenshotsS3} onScreenshotsChange={setScreenshotsS3} stabilityGrade={stabilityGrade} onStabilityGradeChange={setStabilityGrade} fundingRound={fundingRound} onFundingRoundChange={setFundingRound} />
          </TabsContent>
          <TabsContent value="s5">
            <S5Awards screenshots={screenshotsS5} onScreenshotsChange={setScreenshotsS5} />
          </TabsContent>
          <TabsContent value="s6">
            <S6Overseas screenshots={screenshotsS6} onScreenshotsChange={setScreenshotsS6} />
          </TabsContent>
          <TabsContent value="s7"><S7Insider /></TabsContent>
        </div>
      </Tabs>
    </form>
  )
}
