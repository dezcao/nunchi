import { Input } from "@/components/ui/input"
import { Field } from "./field"
import { ScreenshotZone } from "./screenshot-zone"

interface Props {
  screenshots: { file: File; url: string }[]
  onScreenshotsChange: (files: { file: File; url: string }[]) => void
}

export function S6Overseas({ screenshots, onScreenshotsChange }: Props) {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <p className="text-sm text-zinc-400">해외사업을 실제로 검증할 수 있는 지표를 입력합니다. 없으면 비워두세요.</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Field label="해외 SNS 좋아요" hint="(개)">
          <Input name="socialLikes" type="number" placeholder="1200" min={0} />
        </Field>
        <Field label="앱 다운로드" hint="(건)">
          <Input name="appDownloads" type="number" placeholder="5000" min={0} />
        </Field>
        <Field label="리뷰 개수">
          <Input name="reviewCount" type="number" placeholder="80" min={0} />
        </Field>
      </div>
      <ScreenshotZone files={screenshots} onChange={onScreenshotsChange} />
    </div>
  )
}
