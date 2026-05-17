'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { MdHome, MdCalendarMonth, MdBarChart } from 'react-icons/md'

const TABS = [
  { href: '/', label: '홈', Icon: MdHome },
  { href: '/calendar', label: '캘린더', Icon: MdCalendarMonth },
  { href: '/report', label: '리포트', Icon: MdBarChart },
] as const

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t border-gray-100 bg-white/90 backdrop-blur-xl dark:border-neutral-800/80 dark:bg-neutral-900/90">
      <div className="mx-auto flex max-w-xl items-center justify-around px-2 py-1">
        {TABS.map(({ href, label, Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 px-5 py-2 text-[11px] font-medium transition-colors ${
                active
                  ? 'text-violet-600 dark:text-violet-400'
                  : 'text-gray-400 hover:text-gray-600 dark:text-neutral-600 dark:hover:text-neutral-400'
              }`}
            >
              <Icon size={23} />
              {label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
