"use client"

import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ExampleImage } from "./example-image"
import { Field } from "./field"
import { ScreenshotZone } from "./screenshot-zone"
import { SourceTable } from "./source-table"

const GRADES = ["최상위", "상위", "중위", "하위", "없음", "모름"]

export function S4Finance({
  stabilityGrade,
  onStabilityGradeChange,
  screenshots,
  onScreenshotsChange,
}: {
  stabilityGrade: string
  onStabilityGradeChange: (value: string) => void
  screenshots: { file: File; url: string }[]
  onScreenshotsChange: (files: { file: File; url: string }[]) => void
}) {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <p className="text-sm text-zinc-400">3개년 영업이익과 외부 신용등급을 종합합니다.</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Field label="2년 전 영업이익" hint="(억)">
          <Input name="opIncomeMinus2" type="number" placeholder="-2" />
        </Field>
        <Field label="1년 전 영업이익" hint="(억)">
          <Input name="opIncomeMinus1" type="number" placeholder="1" />
        </Field>
        <Field label="최근 영업이익" hint="(억)">
          <Input name="opIncomeN" type="number" placeholder="3" />
        </Field>
      </div>
      <Field label="안정성 등급">
        <Select value={stabilityGrade} onValueChange={onStabilityGradeChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="선택" />
          </SelectTrigger>
          <SelectContent>
            {GRADES.map((g) => (
              <SelectItem key={g} value={g}>{g}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <input type="hidden" name="stabilityGrade" value={stabilityGrade} />
      </Field>
      <ScreenshotZone files={screenshots} onChange={onScreenshotsChange} />
      <SourceTable rows={[
        { field: "영업이익 3년치", sources: [
          { label: "잡코리아", url: "https://www.jobkorea.co.kr" },
          { label: "DART 전자공시", url: "https://dart.fss.or.kr" },
          { label: "나이스비즈인포", url: "https://www.nicebizinfo.com" },
        ]},
        { field: "안정성 등급", sources: [
          { label: "나이스비즈인포", url: "https://www.nicebizinfo.com" },
        ]},
      ]} />
      <ExampleImage
        src="/examples/jobkorea-finance-overview.png"
        caption="잡코리아 → 회사 검색 → 재무분석 탭의 매출액·영업이익·당기순이익 항목을 참고하세요."
      />
    </div>
  )
}
