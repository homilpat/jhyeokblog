'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import { logout } from '@/app/auth/actions'

export default function Header() {
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }
    fetchUser()
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
    })
    
    return () => subscription.unsubscribe()
  }, [supabase.auth])

  return (
    <nav className="border-b border-slate-800/60 bg-[#0f111a] py-4">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 flex justify-between items-center">
        <div className="flex items-center gap-10">
          <Link href="/" className="text-xl font-bold text-white tracking-tight">
            DevJournal
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/" className="text-white border-b-2 border-white pb-1 font-medium">포스트</Link>
            <Link href="/write" className="text-slate-400 hover:text-white transition-colors">글쓰기</Link>
            <Link href="#" className="text-slate-400 hover:text-white transition-colors">리소스</Link>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center relative">
            <svg className="w-4 h-4 absolute left-3 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input 
              type="text" 
              placeholder="검색..." 
              className="bg-[#1a1d27] border border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-sm text-slate-300 focus:outline-none focus:border-slate-600 focus:ring-1 focus:ring-slate-600 w-64 transition-all"
            />
          </div>
          {user ? (
            <form action={logout}>
              <button type="submit" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
                로그아웃
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-4 text-sm font-medium">
              <Link href="/auth" className="text-slate-300 hover:text-white transition-colors">
                로그인
              </Link>
              <Link href="/auth" className="px-4 py-2 bg-cyan-400 text-[#0f111a] font-semibold rounded-md hover:bg-cyan-300 transition-colors">
                회원가입
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
