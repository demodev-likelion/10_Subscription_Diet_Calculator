'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { MdEmail, MdLock, MdArrowForward } from 'react-icons/md'
import { signUp } from '@/app/actions/auth'

export default function SignupPage() {
  const [state, action, isPending] = useActionState(signUp, null)

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 dark:bg-neutral-950">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-violet-700 text-xl font-bold text-white shadow-lg shadow-violet-500/30">
            구
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">구독료 다이어트</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">무료로 시작하세요</p>
          </div>
        </div>

        {/* Form */}
        <form action={action} className="space-y-3">
          {state?.error && (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
              {state.error}
            </div>
          )}

          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-900/5 dark:bg-neutral-800 dark:ring-neutral-700/50">
            <label className="flex items-center gap-3 border-b border-gray-100 px-4 dark:border-neutral-700">
              <MdEmail size={18} className="shrink-0 text-gray-300 dark:text-neutral-600" />
              <input
                name="email"
                type="email"
                placeholder="이메일"
                required
                autoComplete="email"
                className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-gray-300 dark:text-white dark:placeholder:text-neutral-600"
              />
            </label>
            <label className="flex items-center gap-3 px-4">
              <MdLock size={18} className="shrink-0 text-gray-300 dark:text-neutral-600" />
              <input
                name="password"
                type="password"
                placeholder="비밀번호 (6자 이상)"
                required
                minLength={6}
                autoComplete="new-password"
                className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-gray-300 dark:text-white dark:placeholder:text-neutral-600"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-violet-700 active:scale-[0.98] disabled:opacity-50"
          >
            {isPending ? '가입 중...' : (
              <>
                회원가입
                <MdArrowForward size={16} />
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-400 dark:text-neutral-500">
          이미 계정이 있으신가요?{' '}
          <Link href="/login" className="font-semibold text-violet-600 hover:text-violet-700 dark:text-violet-400">
            로그인
          </Link>
        </p>
      </div>
    </div>
  )
}
