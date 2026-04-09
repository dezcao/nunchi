import { Textarea } from "@/components/ui/textarea"
import { Field } from "./field"

export function S7Insider() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <p className="text-sm text-zinc-400">직접 근무·면접 경험이 있다면 AI가 위험 신호를 추출합니다. 없으면 비워두세요.</p>
      <Field label="자유 서술">
        <Textarea
          name="insiderNote"
          placeholder="야근 강요, 임금 지연, 대표 언행, 인턴 의존도 등 직접 관찰한 내용을 자유롭게 작성하세요."
          rows={6}
        />
      </Field>
    </div>
  )
}
