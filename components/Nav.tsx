'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/types'
import { ClipboardList, LayoutDashboard, Users, LogOut, Plus } from 'lucide-react'

export default function Nav({ profile }: { profile: Profile }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/reports', label: 'Reports', icon: ClipboardList },
    ...(profile.role === 'admin' ? [{ href: '/admin/users', label: 'Users', icon: Users }] : []),
  ]

  return (
    <nav className="bg-[#212121] text-white w-64 min-h-screen flex flex-col fixed left-0 top-0 z-10">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-white/10">
        <div className="text-lg font-bold tracking-tight">Marshall Goldman</div>
        <div className="text-xs text-white/40 tracking-widest uppercase mt-0.5">Inspection Portal</div>
      </div>

      {/* Links */}
      <div className="flex-1 px-3 py-4 space-y-1">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-colors ${
              pathname.startsWith(href)
                ? 'bg-[#DD1F2A] text-white'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </div>

      {/* New Report (admin only) */}
      {profile.role === 'admin' && (
        <div className="px-3 pb-4">
          <Link
            href="/reports/new"
            className="flex items-center gap-2 w-full px-3 py-2.5 bg-[#DD1F2A] hover:bg-[#c41a24] rounded text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            New Report
          </Link>
        </div>
      )}

      {/* User */}
      <div className="px-4 py-4 border-t border-white/10">
        <div className="text-xs text-white/40 uppercase tracking-wider mb-1">{profile.role}</div>
        <div className="text-sm font-medium truncate">{profile.full_name || profile.email}</div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 text-xs text-white/40 hover:text-white mt-2 transition-colors"
        >
          <LogOut size={12} /> Sign out
        </button>
      </div>
    </nav>
  )
}
