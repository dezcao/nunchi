"use client"

import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Field } from "./field"
import { ScreenshotZone } from "./screenshot-zone"

const INDUSTRIES = [
  "IT/소프트웨어",
  "바이오/헬스케어",
  "제조",
  "유통/물류",
  "커머스",
  "핀테크/금융",
  "광고/마케팅",
  "교육",
  "건설/부동산",
  "콘텐츠/미디어",
  "기타",
]

export function S0Basic({
  companyName,
  onCompanyNameChange,
  industry,
  onIndustryChange,
  screenshots,
  onScreenshotsChange,
}: {
  companyName: string
  onCompanyNameChange: (value: string) => void
  industry: string
  onIndustryChange: (value: string) => void
  screenshots: { file: File; url: string }[]
  onScreenshotsChange: (files: { file: File; url: string }[]) => void
}) {

  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs leading-5 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
        이 도구는 <span className="font-medium text-zinc-800 dark:text-zinc-200">비상장 스타트업·중소기업</span>의
        데이터를 관찰하는 용도입니다. 대기업·상장사는 DART 전자공시가 훨씬 정확하고,
        이 도구의 해석 프레임(외감 비대상, 산업 내 위치, 정부지원금 사이클 등)도
        중소규모 맥락에 맞춰져 있어 적합하지 않습니다.
        <br />
        업종·업력을 기반으로 맥락에 맞는 분석을 합니다.
      </div>
      <Field label="회사명" required>
        <Input
          name="companyName"
          placeholder="(주)눈치코퍼레이션"
          required
          value={companyName}
          onChange={(e) => onCompanyNameChange(e.target.value)}
        />
      </Field>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="업종">
          <Select value={industry} onValueChange={onIndustryChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="선택" />
            </SelectTrigger>
            <SelectContent>
              {INDUSTRIES.map((i) => (
                <SelectItem key={i} value={i}>{i}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <input type="hidden" name="industry" value={industry} />
        </Field>
        <Field label="설립연도">
          <Input name="foundedYear" type="number" placeholder="2018" min={1900} max={2030} />
        </Field>
        <Field label="사업자번호">
          <Input name="bizNumber" placeholder="000-00-00000" />
        </Field>
      </div>
      <Field label="홈페이지">
        <Input name="website" type="url" placeholder="https://example.com" />
      </Field>
      <ScreenshotZone files={screenshots} onChange={onScreenshotsChange} />
    </div>
  )
}
