"use client"

import { useState } from "react"

/**
 * public/examples/ 의 예시 스크린샷을 표시합니다.
 * 파일이 없으면 자동으로 숨깁니다.
 */
export function ExampleImage({ src, caption }: { src: string; caption: string }) {
  const [hidden, setHidden] = useState(false)

  if (hidden) return null

  return (
    <div className="mt-2 flex flex-col gap-1.5">
      <p className="text-[11px] font-medium text-zinc-400">참고 예시</p>
      <p className="text-[11px] text-zinc-400">{caption}</p>
      <img
        src={src}
        alt={caption}
        onError={() => setHidden(true)}
        className="max-w-full rounded-lg border border-zinc-200 dark:border-zinc-700"
      />
    </div>
  )
}
