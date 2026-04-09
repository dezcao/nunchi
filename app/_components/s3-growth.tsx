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
const FUNDING_ROUNDS = [
    "없음/부트스트랩",
    "Seed",
    "Pre-A",
    "Series A",
    "Series B",
    "Series C 이상",
    "모름",
]

interface Props {
    screenshots: { file: File; url: string }[]
    onScreenshotsChange: (files: { file: File; url: string }[]) => void
    stabilityGrade: string
    onStabilityGradeChange: (value: string) => void
    fundingRound: string
    onFundingRoundChange: (value: string) => void
}

export function S3Growth({ screenshots, onScreenshotsChange, stabilityGrade, onStabilityGradeChange, fundingRound, onFundingRoundChange }: Props) {

    return (
        <div className="flex w-full max-w-3xl flex-col gap-4">
            <p className="text-sm text-zinc-400">
                3개년 매출·영업이익 추이, 산업 내 안정성, 투자 라운드를 종합합니다.
                적자 기업의 성격을 '의도된 적자'와 '자본잠식 접근'으로 가르는 데 투자 정보가 핵심 단서입니다.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field label="2년 전 매출" hint="(억)">
                    <Input name="revenueMinus2" type="number" placeholder="20" min={0} />
                </Field>
                <Field label="1년 전 매출" hint="(억)">
                    <Input name="revenueMinus1" type="number" placeholder="15" min={0} />
                </Field>
                <Field label="최근 매출" hint="(억)">
                    <Input name="revenueN" type="number" placeholder="30" min={0} />
                </Field>
            </div>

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

            <Field label="안정성" hint="(나이스비즈인포 산업 내 위치)">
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

            <div className="mt-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                <p className="mb-3 text-xs font-medium text-zinc-500">투자 라운드 (공개된 것만)</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Field label="최근 라운드">
                        <Select value={fundingRound} onValueChange={onFundingRoundChange}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="선택" />
                            </SelectTrigger>
                            <SelectContent>
                                {FUNDING_ROUNDS.map((r) => (
                                    <SelectItem key={r} value={r}>{r}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <input type="hidden" name="fundingRound" value={fundingRound} />
                    </Field>
                    <Field label="누적 투자금" hint="(억)">
                        <Input name="fundingAmount" type="number" placeholder="50" min={0} />
                    </Field>
                    <Field label="마지막 라운드" hint="(연도)">
                        <Input name="lastFundingYear" type="number" placeholder="2023" min={2000} max={2030} />
                    </Field>
                </div>
            </div>

            <ScreenshotZone files={screenshots} onChange={onScreenshotsChange} />

            <SourceTable rows={[
                { field: "매출·영업이익 3년치", sources: [
                        { label: "잡코리아", url: "https://www.jobkorea.co.kr" },
                        { label: "DART 전자공시", url: "https://dart.fss.or.kr" },
                        { label: "나이스비즈인포", url: "https://www.nicebizinfo.com" },
                        { label: "SMINFO", url: "https://sminfo.mss.go.kr" },
                    ]},
                { field: "안정성", sources: [
                        { label: "나이스비즈인포", url: "https://www.nicebizinfo.com" },
                    ]},
                { field: "투자 라운드", sources: [
                        { label: "혁신의숲", url: "https://www.innoforest.co.kr" },
                        { label: "더브이씨", url: "https://thevc.kr" },
                        { label: "스타트업레시피", url: "https://startuprecipe.co.kr" },
                    ]},
            ]} />
            <ExampleImage
                src="/examples/jobkorea-finance-overview.png"
                caption="잡코리아 → 회사 검색 → 재무분석 탭에서 매출액·영업이익을 확인하세요."
            />
            <ExampleImage
                src="/examples/nicebiz-industry.png"
                caption="나이스비즈인포 → 회사 검색 → 산업 정보 → 산업 내 위치의 안정성 항목을 참고하세요."
            />
        </div>
    )
}