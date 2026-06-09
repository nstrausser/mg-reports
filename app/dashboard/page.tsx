export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { OVERALL_LABELS, OVERALL_COLORS } from '@/types'
import { ClipboardList, AlertTriangle, CheckCircle, TrendingDown, Clock } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const { data: reports } = await supabase
    .from('reports')
    .select('id, year_make_model_trim, vin, stock_number, overall_condition, est_recon_cost, date_inspected, created_at')
    .order('created_at', { ascending: false })
    .limit(50)

  const counts = {
    total: reports?.length ?? 0,
    retailReady: reports?.filter(r => r.overall_condition === 'retail-ready').length ?? 0,
    needsRecon: reports?.filter(r => ['minor-recon','major-recon'].includes(r.overall_condition)).length ?? 0,
    wholesale: reports?.filter(r => r.overall_condition === 'wholesale').length ?? 0,
  }

  const recentReports = reports?.slice(0, 8) ?? []

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#212121]">Dashboard</h1>
        <p className="text-sm text-[#696969] mt-1">Welcome back, {profile?.full_name?.split(' ')[0] ?? 'there'}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Reports', value: counts.total, icon: ClipboardList, color: 'text-[#212121]' },
          { label: 'Retail Ready', value: counts.retailReady, icon: CheckCircle, color: 'text-green-600' },
          { label: 'Needs Recon', value: counts.needsRecon, icon: AlertTriangle, color: 'text-yellow-600' },
          { label: 'Wholesale', value: counts.wholesale, icon: TrendingDown, color: 'text-[#DD1F2A]' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-[#696969] uppercase tracking-wider font-medium">{label}</span>
              <Icon size={16} className={color} />
            </div>
            <div className={`text-3xl font-bold ${color}`}>{value}</div>
          </div>
        ))}
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={15} className="text-[#696969]" />
            <span className="text-sm font-semibold text-[#212121]">Recent Reports</span>
          </div>
          <Link href="/reports" className="text-xs text-[#DD1F2A] hover:underline font-medium">View all</Link>
        </div>
        <div className="divide-y divide-gray-50">
          {recentReports.length === 0 && (
            <div className="px-5 py-8 text-center text-sm text-[#696969]">No reports yet.</div>
          )}
          {recentReports.map(report => (
            <Link
              key={report.id}
              href={`/reports/${report.id}`}
              className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors"
            >
              <div>
                <div className="text-sm font-medium text-[#212121]">
                  {report.year_make_model_trim || 'Untitled Vehicle'}
                </div>
                <div className="text-xs text-[#696969] mt-0.5">
                  {report.stock_number && <span className="mr-3">#{report.stock_number}</span>}
                  {report.vin && <span className="font-mono">{report.vin}</span>}
                </div>
              </div>
              <div className="flex items-center gap-4">
                {report.overall_condition && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${OVERALL_COLORS[report.overall_condition]}`}>
                    {OVERALL_LABELS[report.overall_condition]}
                  </span>
                )}
                <span className="text-xs text-[#696969]">
                  {new Date(report.created_at).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
