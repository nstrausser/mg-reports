export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ToggleRoleButton from '@/components/ToggleRoleButton'

export default async function UsersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/dashboard')

  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#212121]">Users</h1>
        <p className="text-sm text-[#696969] mt-1">Manage access and roles</p>
      </div>

      <div className="bg-white rounded shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#E5E5E5]">
              <th className="px-4 py-3 text-left text-xs font-semibold text-[#696969] uppercase tracking-wider">Name</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[#696969] uppercase tracking-wider">Email</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[#696969] uppercase tracking-wider">Role</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[#696969] uppercase tracking-wider">Joined</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {users?.map(u => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-[#212121]">{u.full_name || '—'}</td>
                <td className="px-4 py-3 text-[#696969]">{u.email}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    u.role === 'admin' ? 'bg-[#DD1F2A]/10 text-[#DD1F2A]' : 'bg-gray-100 text-[#696969]'
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#696969] text-xs">
                  {new Date(u.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  {u.id !== user.id && (
                    <ToggleRoleButton userId={u.id} currentRole={u.role} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
