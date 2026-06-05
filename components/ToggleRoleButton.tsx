'use client'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function ToggleRoleButton({ userId, currentRole }: { userId: string; currentRole: string }) {
  const supabase = createClient()
  const router = useRouter()

  const toggle = async () => {
    const newRole = currentRole === 'admin' ? 'salesperson' : 'admin'
    if (!confirm(`Change this user to ${newRole}?`)) return
    await supabase.from('profiles').update({ role: newRole }).eq('id', userId)
    router.refresh()
  }

  return (
    <button onClick={toggle}
      className="text-xs text-[#696969] hover:text-[#DD1F2A] border border-gray-200 px-2 py-1 rounded transition-colors hover:border-[#DD1F2A]">
      Make {currentRole === 'admin' ? 'Salesperson' : 'Admin'}
    </button>
  )
}
