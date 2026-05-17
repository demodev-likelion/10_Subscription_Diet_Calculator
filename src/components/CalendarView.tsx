'use client'

import { useState, useRef, useEffect } from 'react'
import { MdChevronLeft, MdChevronRight } from 'react-icons/md'
import { getBillingDatesInMonth, getDaysInMonth, getFirstDayOfWeek } from '@/lib/calendarUtils'
import { ServiceIconBadge } from '@/lib/serviceIcons'
import type { Subscription, Category } from '@/lib/supabase/database.types'

function formatKRW(n: number) {
  return '₩' + Math.round(n).toLocaleString('ko-KR')
}

function dday(dateStr: string, year: number, month: number, day: number) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(year, month - 1, day)
  const diff = Math.round((target.getTime() - today.getTime()) / 86400000)
  if (diff === 0) return 'D-day'
  if (diff > 0) return `D-${diff}`
  return `D+${Math.abs(diff)}`
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

type Props = {
  subscriptions: Subscription[]
}

export function CalendarView({ subscriptions }: Props) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1) // 1-indexed
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  const billingMap = getBillingDatesInMonth(subscriptions, year, month)
  const daysInMonth = getDaysInMonth(year, month)
  const firstDow = getFirstDayOfWeek(year, month)

  const today = now.getFullYear() === year && now.getMonth() + 1 === month ? now.getDate() : null

  function prevMonth() {
    if (month === 1) { setYear(y => y - 1); setMonth(12) }
    else setMonth(m => m - 1)
    setSelectedDay(null)
  }

  function nextMonth() {
    if (month === 12) { setYear(y => y + 1); setMonth(1) }
    else setMonth(m => m + 1)
    setSelectedDay(null)
  }

  function handleDayClick(day: number) {
    setSelectedDay(prev => (prev === day ? null : day))
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setSelectedDay(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const selectedSubs = selectedDay ? (billingMap.get(selectedDay) ?? []) : []

  return (
    <div className="space-y-4">
      {/* Month header */}
      <div className="flex items-center justify-between">
        <button
          onClick={prevMonth}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
        >
          <MdChevronLeft size={22} />
        </button>
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
          {year}년 {month}월
        </h2>
        <button
          onClick={nextMonth}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
        >
          <MdChevronRight size={22} />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 text-center">
        {WEEKDAYS.map((d, i) => (
          <div
            key={d}
            className={`py-1.5 text-xs font-medium ${
              i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-400 dark:text-neutral-500'
            }`}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} />

          const subs = billingMap.get(day) ?? []
          const isToday = day === today
          const isSelected = day === selectedDay
          const dow = (firstDow + day - 1) % 7

          return (
            <button
              key={day}
              onClick={() => subs.length > 0 ? handleDayClick(day) : undefined}
              className={`relative flex flex-col items-center gap-0.5 rounded-xl py-1.5 transition-colors ${
                subs.length > 0 ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-800' : 'cursor-default'
              } ${isSelected ? 'bg-violet-50 dark:bg-violet-900/20' : ''}`}
            >
              {/* Day number */}
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium ${
                  isToday
                    ? 'bg-violet-600 text-white'
                    : dow === 0
                    ? 'text-red-400 dark:text-red-400'
                    : dow === 6
                    ? 'text-blue-400 dark:text-blue-400'
                    : 'text-gray-700 dark:text-neutral-300'
                }`}
              >
                {day}
              </span>

              {/* Billing dots */}
              {subs.length > 0 && (
                <div className="flex items-center gap-0.5">
                  {subs.slice(0, 3).map((sub) => (
                    <span
                      key={sub.id}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: sub.color }}
                    />
                  ))}
                  {subs.length > 3 && (
                    <span className="text-[9px] leading-none text-gray-400">+</span>
                  )}
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Selected day detail */}
      {selectedDay !== null && selectedSubs.length > 0 && (
        <div
          ref={popoverRef}
          className="rounded-2xl border border-violet-100 bg-white shadow-lg dark:border-violet-900/30 dark:bg-neutral-800"
        >
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-neutral-700">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">
              {month}월 {selectedDay}일 결제 예정
            </p>
            <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-medium text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
              {dday('', year, month, selectedDay)}
            </span>
          </div>
          <ul className="divide-y divide-gray-100 dark:divide-neutral-700">
            {selectedSubs.map((sub) => (
              <li key={sub.id} className="flex items-center gap-3 px-4 py-3">
                <ServiceIconBadge
                  name={sub.name}
                  category={sub.category as Category}
                  color={sub.color}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm font-medium ${sub.is_active ? 'text-gray-900 dark:text-white' : 'text-gray-400 line-through dark:text-neutral-500'}`}>
                    {sub.name}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-neutral-500">
                    {sub.billing_cycle === 'monthly' ? '월 결제' : sub.billing_cycle === 'yearly' ? '연 결제' : '주 결제'}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-gray-900 dark:text-white">
                  {formatKRW(sub.amount)}
                </p>
              </li>
            ))}
          </ul>
          {/* Total */}
          <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 dark:border-neutral-700">
            <p className="text-xs text-gray-500 dark:text-neutral-400">합계</p>
            <p className="text-sm font-bold text-violet-600 dark:text-violet-400">
              {formatKRW(selectedSubs.reduce((s, sub) => s + sub.amount, 0))}
            </p>
          </div>
        </div>
      )}

      {/* Monthly billing summary */}
      <div className="rounded-2xl bg-white px-4 py-4 shadow-sm dark:bg-neutral-800">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-neutral-400">
          {month}월 결제 예정 목록
        </p>
        {billingMap.size === 0 ? (
          <p className="text-sm text-gray-400 dark:text-neutral-500">이번 달 결제 예정이 없습니다</p>
        ) : (
          <ul className="space-y-2">
            {Array.from(billingMap.entries())
              .sort(([a], [b]) => a - b)
              .map(([day, subs]) => (
                <li key={day} className="flex items-center gap-3">
                  <span className="w-12 shrink-0 text-xs font-medium text-gray-500 dark:text-neutral-400">
                    {month}/{String(day).padStart(2, '0')}
                  </span>
                  <div className="flex min-w-0 flex-1 items-center gap-1.5">
                    {subs.map((sub) => (
                      <ServiceIconBadge
                        key={sub.id}
                        name={sub.name}
                        category={sub.category as Category}
                        color={sub.color}
                        size="sm"
                      />
                    ))}
                    {subs.length > 1 && (
                      <span className="truncate text-xs text-gray-500 dark:text-neutral-400">
                        {subs.map(s => s.name).join(', ')}
                      </span>
                    )}
                    {subs.length === 1 && (
                      <span className="truncate text-xs text-gray-700 dark:text-neutral-300">
                        {subs[0].name}
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-gray-700 dark:text-neutral-300">
                    {formatKRW(subs.reduce((s, sub) => s + sub.amount, 0))}
                  </span>
                </li>
              ))}
          </ul>
        )}
      </div>
    </div>
  )
}
