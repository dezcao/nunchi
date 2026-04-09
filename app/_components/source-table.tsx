type SourceLink = { label: string; url: string }
type SourceRow = { field: string; sources: SourceLink[] }

/** 탭 하단 참고 사이트 테이블 */
export function SourceTable({ rows }: { rows: SourceRow[] }) {
  return (
    <div className="mt-6 border-t border-zinc-100 pt-4 dark:border-zinc-800">
      <p className="mb-2 text-[11px] font-medium text-zinc-400">참고 사이트</p>
      <table className="w-full text-[11px] text-zinc-500">
        <tbody>
          {rows.map((row) => (
            <tr key={row.field} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800">
              <td className="py-1.5 pr-4 text-zinc-400">{row.field}</td>
              <td className="py-1.5">
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  {row.sources.map((s, i) => (
                    <a
                      key={s.url}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={i === 0
                        ? "underline-offset-2 hover:underline"
                        : "text-zinc-400 underline-offset-2 hover:underline"
                      }
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
