"use client"

import { useEffect, useRef } from "react"

interface Screenshot {
  file: File
  url: string
}

/**
 * Ctrl+V 붙여넣기 또는 클릭 업로드로 스크린샷을 첨부하는 존.
 * 상태는 부모(page.tsx)가 관리하고, files/onChange로 주고받습니다.
 */
export function ScreenshotZone({
  files,
  onChange,
}: {
  files: Screenshot[]
  onChange: (files: Screenshot[]) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const newImages = Array.from(e.clipboardData?.items ?? [])
        .filter((item) => item.type.startsWith("image/"))
        .map((item) => item.getAsFile())
        .filter((f): f is File => f !== null)
        .map((file) => ({ file, url: URL.createObjectURL(file) }))

      if (newImages.length > 0) onChange([...files, ...newImages])
    }

    document.addEventListener("paste", handlePaste)
    return () => document.removeEventListener("paste", handlePaste)
  }, [files, onChange])

  const addFiles = (fileList: FileList | null) => {
    if (!fileList) return
    const newImages = Array.from(fileList)
      .filter((f) => f.type.startsWith("image/"))
      .map((file) => ({ file, url: URL.createObjectURL(file) }))
    onChange([...files, ...newImages])
  }

  const remove = (index: number) => {
    URL.revokeObjectURL(files[index].url)
    onChange(files.filter((_, i) => i !== index))
  }

  return (
    <div className="flex flex-col gap-2">
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {files.map((img, i) => (
            <div key={i} className="group relative">
              <img
                src={img.url}
                alt=""
                className="h-24 w-24 rounded-md border border-zinc-200 object-cover dark:border-zinc-700"
              />
              <button
                type="button"
                onClick={() => remove(i)}
                className="absolute -right-1 -top-1 hidden size-4 items-center justify-center rounded-full bg-zinc-800 text-[10px] text-white group-hover:flex dark:bg-zinc-200 dark:text-zinc-900"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex w-full cursor-pointer items-center justify-center rounded-lg border border-dashed border-zinc-300 px-4 py-3 text-xs text-zinc-400 transition-colors hover:border-zinc-400 hover:text-zinc-500 dark:border-zinc-700 dark:hover:border-zinc-600"
      >
        {files.length === 0 ? "Ctrl+V 붙여넣기 또는 클릭하여 스크린샷 첨부" : "+ 추가"}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />
    </div>
  )
}
