'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      window.location.href = '/dashboard'
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5]">
      <div className="bg-white shadow-lg w-full max-w-sm p-10 flex flex-col items-center gap-8">
        <div className="text-center">
          <div className="text-3xl font-bold tracking-tight text-[#212121]">Marshall Goldman</div>
          <div className="text-xs text-[#696969] mt-1 tracking-widest uppercase">Vehicle Inspection Portal</div>
        </div>

        <div className="w-12 border-t-2 border-[#DD1F2A]" />

        <form onSubmit={handleLogin} className="w-full flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            className="w-full border border-gray-200 rounded px-4 py-3 text-sm text-[#212121] focus:outline-none focus:border-[#DD1F2A]"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            className="w-full border border-gray-200 rounded px-4 py-3 text-sm text-[#212121] focus:outline-none focus:border-[#DD1F2A]"
          />
          {error && <div className="text-xs text-[#DD1F2A] text-center">{error}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#DD1F2A] text-white rounded px-4 py-3 text-sm font-medium hover:bg-[#b81822] transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="text-xs text-[#696969] text-center">marshallgoldman.com</div>
      </div>
    </div>
  )
}
