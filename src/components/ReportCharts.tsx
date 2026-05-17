'use client'

export type TrendPoint = { label: string; total: number }
export type CategorySlice = { category: string; label: string; color: string; total: number; pct: number }

interface ReportChartsProps {
  trend: TrendPoint[]
  categories: CategorySlice[]
  monthlyTotal: number
}

function formatKRW(n: number) {
  return '₩' + Math.round(n).toLocaleString('ko-KR')
}

// ── 6개월 추이 라인 차트 ──────────────────────────────────────────
function LineChart({ data }: { data: TrendPoint[] }) {
  const W = 300
  const H = 120
  const padL = 8
  const padR = 8
  const padT = 12
  const padB = 28

  const max = Math.max(...data.map((d) => d.total), 1)
  const xs = data.map((_, i) => padL + (i / (data.length - 1)) * (W - padL - padR))
  const ys = data.map((d) => padT + (1 - d.total / max) * (H - padT - padB))

  const linePoints = xs.map((x, i) => `${x},${ys[i]}`).join(' ')
  const areaPoints = [
    `${xs[0]},${H - padB}`,
    ...xs.map((x, i) => `${x},${ys[i]}`),
    `${xs[xs.length - 1]},${H - padB}`,
  ].join(' ')

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-label="최근 6개월 지출 추이">
      <defs>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 수평 가이드 라인 */}
      {[0.25, 0.5, 0.75, 1].map((r) => {
        const y = padT + (1 - r) * (H - padT - padB)
        return (
          <line
            key={r}
            x1={padL}
            y1={y}
            x2={W - padR}
            y2={y}
            stroke="currentColor"
            strokeOpacity="0.08"
            strokeWidth="1"
          />
        )
      })}

      {/* 면 채우기 */}
      <polygon points={areaPoints} fill="url(#lineGrad)" />

      {/* 꺾은선 */}
      <polyline
        points={linePoints}
        fill="none"
        stroke="#8b5cf6"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* 데이터 포인트 */}
      {xs.map((x, i) => (
        <circle key={i} cx={x} cy={ys[i]} r="3.5" fill="#8b5cf6" />
      ))}

      {/* X축 레이블 */}
      {data.map((d, i) => (
        <text
          key={i}
          x={xs[i]}
          y={H - padB + 14}
          textAnchor="middle"
          fontSize="9"
          fill="currentColor"
          opacity="0.5"
        >
          {d.label}
        </text>
      ))}
    </svg>
  )
}

// ── 카테고리 도넛 차트 ────────────────────────────────────────────
function DonutChart({ slices, total }: { slices: CategorySlice[]; total: number }) {
  const R = 38
  const CX = 60
  const CY = 60
  const CIRC = 2 * Math.PI * R

  let offset = 0
  const segments = slices.map((s) => {
    const dash = (s.pct / 100) * CIRC
    const gap = CIRC - dash
    const seg = { ...s, dash, gap, offset }
    offset += dash
    return seg
  })

  return (
    <svg viewBox="0 0 120 120" className="w-full max-w-[120px] shrink-0" aria-label="카테고리별 지출">
      {/* 배경 원 */}
      <circle cx={CX} cy={CY} r={R} fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="14" />

      {/* 세그먼트 */}
      {segments.map((seg) => (
        <circle
          key={seg.category}
          cx={CX}
          cy={CY}
          r={R}
          fill="none"
          stroke={seg.color}
          strokeWidth="14"
          strokeDasharray={`${seg.dash} ${seg.gap}`}
          strokeDashoffset={-seg.offset}
          style={{ transform: 'rotate(-90deg)', transformOrigin: `${CX}px ${CY}px` }}
        />
      ))}

      {/* 중앙 텍스트 */}
      <text x={CX} y={CY - 5} textAnchor="middle" fontSize="9" fill="currentColor" opacity="0.5">
        월 합계
      </text>
      <text x={CX} y={CY + 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">
        {formatKRW(total)}
      </text>
    </svg>
  )
}

// ── 메인 컴포넌트 ─────────────────────────────────────────────────
export function ReportCharts({ trend, categories, monthlyTotal }: ReportChartsProps) {
  const hasData = categories.length > 0

  return (
    <div className="space-y-4">
      {/* 6개월 추이 */}
      <div className="rounded-2xl bg-white px-4 py-4 shadow-sm ring-1 ring-gray-900/5 dark:bg-neutral-800 dark:ring-neutral-700/50">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-neutral-500">
          최근 6개월 추이
        </p>
        {trend.every((t) => t.total === 0) ? (
          <p className="py-6 text-center text-sm text-gray-400 dark:text-neutral-500">데이터가 없습니다</p>
        ) : (
          <LineChart data={trend} />
        )}
      </div>

      {/* 카테고리 도넛 */}
      <div className="rounded-2xl bg-white px-4 py-4 shadow-sm ring-1 ring-gray-900/5 dark:bg-neutral-800 dark:ring-neutral-700/50">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-neutral-500">
          카테고리별 지출
        </p>
        {!hasData ? (
          <p className="py-6 text-center text-sm text-gray-400 dark:text-neutral-500">데이터가 없습니다</p>
        ) : (
          <div className="flex items-center gap-4">
            <DonutChart slices={categories} total={monthlyTotal} />
            <ul className="flex flex-col gap-2">
              {categories.map((c) => (
                <li key={c.category} className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: c.color }}
                    aria-hidden="true"
                  />
                  <span className="text-xs text-gray-600 dark:text-neutral-400">{c.label}</span>
                  <span className="ml-auto text-xs font-semibold tabular-nums text-gray-900 dark:text-white">
                    {formatKRW(c.total)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
