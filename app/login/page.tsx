'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const supabase = createClient()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    if (mode === 'signin') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
      else router.push('/dashboard')
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setError(error.message)
      else setMessage('Check your email to confirm your account.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5]">
      <div className="bg-white shadow-lg w-full max-w-sm p-10 flex flex-col items-center gap-6">
        <div className="text-center">
          <div className="text-3xl font-bold tracking-tight text-[#212121]">Marshall Goldman</div>
          <div className="text-xs text-[#696969] mt-1 tracking-widest uppercase">Vehicle Inspection Portal</div>
        </div>

        <div className="w-12 border-t-2 border-[#DD1F2A]" />

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#696969] uppercase tracking-wider mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full border border-gray-200 rounded px-3 py-2 text-sm outline-none focus:border-[#DD1F2A]"
              placeholder="you@marshallgoldman.com"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#696969] uppercase tracking-wider mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="w-full border border-gray-200 rounded px-3 py-2 text-sm outline-none focus:border-[#DD1F2A]"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-xs text-[#DD1F2A]">{error}</p>}
          {message && <p className="text-xs text-green-600">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#DD1F2A] text-white py-2.5 rounded text-sm font-medium hover:bg-[#c41a24] transition-colors disabled:opacity-50 mt-1"
          >
            {loading ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <button
          onClick={() => { setMode(m => m === 'signin' ? 'signup' : 'signin'); setError(''); setMessage('') }}
          className="text-xs text-[#696969] hover:text-[#212121] transition-colors"
        >
          {mode === 'signin' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
        </button>

        <div className="text-xs text-[#696969]">marshallgoldman.com</div>
      </div>
    </div>
  )
}
