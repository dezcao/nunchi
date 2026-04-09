import { Input } from "@/components/ui/input"
import { Field } from "./field"
import { ScreenshotZone } from "./screenshot-zone"
import { SourceTable } from "./source-table"
import { ExampleImage } from "./example-image"

interface Props {
    screenshots: { file: File; url: string }[]
    onScreenshotsChange: (files: { file: File; url: string }[]) => void
}

export function S2Turnover({ screenshots, onScreenshotsChange }: Props) {
    return (
        <div className="flex w-full max-w-3xl flex-col gap-4">
            <p className="text-sm text-zinc-400">
                입·퇴사율, 평균 근속, 연봉 수준으로 인력 건강도를 측정합니다.
                평균 근속은 연간 누적 비율의 착시(프로젝트 종료·법인 분리 등)를 보정하는 핵심 지표입니다.
                수치를 직접 입력하거나, 스크린샷만 첨부해도 됩니다.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="연 입사율" hint="(%)">
                    <Input name="hireRate" type="number" placeholder="25" min={0} max={100} />
                </Field>
                <Field label="연 퇴사율" hint="(%)">
                    <Input name="turnoverRate" type="number" placeholder="30" min={0} max={100} />
                </Field>
                <Field label="평균 근속" hint="(년)">
                    <Input name="avgTenure" type="number" placeholder="2.5" min={0} step={0.1} />
                </Field>
                <Field label="신입 평균연봉" hint="(만원)">
                    <Input name="entrySalary" type="number" placeholder="3200" min={0} />
                </Field>
            </div>
            <ScreenshotZone files={screenshots} onChange={onScreenshotsChange} />
            <SourceTable rows={[
                { field: "입·퇴사율", sources: [
                        { label: "나이스비즈인포", url: "https://www.nicebizinfo.com" },
                        { label: "크레딧잡", url: "https://kreditjob.com" },
                        { label: "캐치", url: "https://www.catch.co.kr" },
                    ]},
                { field: "평균 근속", sources: [
                        { label: "크레딧잡", url: "https://kreditjob.com" },
                        { label: "나이스비즈인포", url: "https://www.nicebizinfo.com" },
                    ]},
                { field: "신입 평균연봉", sources: [
                        { label: "나이스비즈인포", url: "https://www.nicebizinfo.com" },
                        { label: "크레딧잡", url: "https://kreditjob.com" },
                        { label: "사람인", url: "https://www.saramin.co.kr" },
                    ]},
            ]} />
            <ExampleImage
                src="/examples/nicebiz-salary-in-out.png"
                caption="나이스비즈인포 → 회사 검색 → 이 화면의 연봉·입퇴사율 항목을 참고하세요."
            />
        </div>
    )
}