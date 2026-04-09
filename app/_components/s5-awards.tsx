import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Field } from "./field"
import { ScreenshotZone } from "./screenshot-zone"

interface Props {
  screenshots: { file: File; url: string }[]
  onScreenshotsChange: (files: { file: File; url: string }[]) => void
}

export function S5Awards({ screenshots, onScreenshotsChange }: Props) {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <p className="text-sm text-zinc-400">수상·지원금 화려함 대비 실제 시장 검증 수준을 측정합니다.</p>
      <Field label="정부지원금·R&D 과제 이력">
        <Textarea name="govGrants" placeholder="TIPS 2022, 중소기업 R&D 2023…" rows={2} />
      </Field>
      <Field label="수상 이력">
        <Textarea name="awards" placeholder="대한민국 스타트업 대상 2023, 장관상…" rows={2} />
      </Field>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Field label="고객 도입 사례 (실명 공개)" hint="(건수)">
            <Input name="caseStudyCount" type="number" placeholder="0" min={0} />
          </Field>
          <p className="text-xs text-zinc-400">홈페이지 '고객 사례'에 실명 기업이 등장하거나, 언론에 "A기업, B社 솔루션 도입해 성과" 형태의 기사가 난 건수.</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer">
            <Checkbox name="thirdPartyVerified" value="true" />
            제3자 독립 취재 기사 있음
          </label>
          <p className="text-xs text-zinc-400">회사가 배포한 보도자료·광고성 기사가 아닌, 기자나 외부 기관이 독립적으로 취재·확인한 기사.</p>
        </div>
      </div>
      <ScreenshotZone files={screenshots} onChange={onScreenshotsChange} />
    </div>
  )
}
