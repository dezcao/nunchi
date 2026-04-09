import React from "react"

/**
 * 라벨 + 입력 필드 묶음
 */
export function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string
  hint?: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm text-zinc-500 dark:text-zinc-400">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
        {hint && <span className="ml-1 text-zinc-400">{hint}</span>}
      </label>
      {children}
    </div>
  )
}
