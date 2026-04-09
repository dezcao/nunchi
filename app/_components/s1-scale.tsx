import { Input } from "@/components/ui/input"
import { Field } from "./field"
import { ScreenshotZone } from "./screenshot-zone"
import { SourceTable } from "./source-table"
import { ExampleImage } from "./example-image"

interface Props {
  screenshots: { file: File; url: string }[]
  onScreenshotsChange: (files: { file: File; url: string }[]) => void
}

export function S1Scale({ screenshots, onScreenshotsChange }: Props) {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <p className="text-sm text-zinc-400">직원 수와 매출의 정합성을 분석합니다. 수치를 직접 입력하거나, 스크린샷만 첨부해도 됩니다.</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="직원 수" hint="(명)">
          <Input name="employeeCount" type="number" placeholder="42" min={0} />
        </Field>
        <Field label="최근 매출" hint="(억원)">
          <Input name="revenue" type="number" placeholder="30" min={0} />
        </Field>
      </div>
      <ScreenshotZone files={screenshots} onChange={onScreenshotsChange} />
      <SourceTable rows={[
        { field: "직원 수", sources: [
          { label: "잡코리아", url: "https://www.jobkorea.co.kr" },
          { label: "나이스비즈인포", url: "https://www.nicebizinfo.com" },
          { label: "사람인", url: "https://www.saramin.co.kr" },
        ]},
        { field: "최근 매출", sources: [
          { label: "나이스비즈인포", url: "https://www.nicebizinfo.com" },
          { label: "SMINFO", url: "https://sminfo.mss.go.kr" },
        ]},
      ]} />
      <ExampleImage
        src="/examples/jobkorea-employee-count.png"
        caption="잡코리아 → 회사 검색 → 이 화면의 직원 수 항목을 참고하세요."
      />
    </div>
  )
}
