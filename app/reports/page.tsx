export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { OVERALL_LABELS, OVERALL_COLORS } from '@/types'
import { Plus, Search } from 'lucide-react'

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; condition?: string }>
}) {
  const { q, condition } = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single()

  let query = supabase
    .from('reports')
    .select('id, year_make_model_trim, vin, stock_number, overall_condition, est_recon_cost, date_inspected, odometer, inspected_by, created_at')
    .order('created_at', { ascending: false })

  if (condition) query = query.eq('overall_condition', condition)

  const { data: reports } = await query

  const filtered = reports?.filter(r => {
    if (!q) return true
    const search = q.toLowerCase()
    return (
      r.year_make_model_trim?.toLowerCase().includes(search) ||
      r.vin?.toLowerCase().includes(search) ||
      r.stock_number?.toLowerCase().includes(search)
    )
  }) ?? []

  const conditions = ['retail-ready','minor-recon','major-recon','wholesale']

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#212121]">Reports</h1>
          <p className="text-sm text-[#696969] mt-1">{filtered.length} report{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        {profile?.role === 'admin' && (
          <Link
            href="/reports/new"
            className="flex items-center gap-2 bg-[#DD1F2A] text-white px-4 py-2 rounded text-sm font-medium hover:bg-[#c41a24] transition-colors"
          >
            <Plus size={16} /> New Report
          </Link>
        )}
      </div>

      {/* Search + filter */}
      <div className="bg-white rounded shadow-sm p-4 mb-5 flex gap-3">
        <form className="flex-1 flex gap-3" method="GET">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#696969]" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search by make/model, VIN, or stock #"
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded text-sm outline-none focus:border-[#DD1F2A]"
            />
          </div>
          <select
            name="condition"
            defaultValue={condition ?? ''}
            className="border border-gray-200 rounded px-3 py-2 text-sm outline-none focus:border-[#DD1F2A] text-[#212121]"
          >
            <option value="">All Conditions</option>
            {conditions.map(c => (
              <option key={c} value={c}>{OVERALL_LABELS[c]}</option>
            ))}
          </select>
          <button
            type="submit"
            className="bg-[#212121] text-white px-4 py-2 rounded text-sm font-medium hover:bg-black transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#E5E5E5] text-left">
              <th className="px-4 py-3 text-xs font-semibold text-[#696969] uppercase tracking-wider">Vehicle</th>
              <th className="px-4 py-3 text-xs font-semibold text-[#696969] uppercase tracking-wider">Stock #</th>
              <th className="px-4 py-3 text-xs font-semibold text-[#696969] uppercase tracking-wider">VIN</th>
              <th className="px-4 py-3 text-xs font-semibold text-[#696969] uppercase tracking-wider">Mileage</th>
              <th className="px-4 py-3 text-xs font-semibold text-[#696969] uppercase tracking-wider">Condition</th>
              <th className="px-4 py-3 text-xs font-semibold text-[#696969] uppercase tracking-wider">Est. Recon</th>
              <th className="px-4 py-3 text-xs font-semibold text-[#696969] uppercase tracking-wider">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-[#696969]">No reports found.</td></tr>
            )}
            {filtered.map(report => (
              <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <Link href={`/reports/${report.id}`} className="font-medium text-[#212121] hover:text-[#DD1F2A] transition-colors">
                    {report.year_make_model_trim || <span className="text-[#696969] italic">Untitled</span>}
                  </Link>
                </td>
                <td className="px-4 py-3 text-[#696969]">{report.stock_number || '—'}</td>
                <td className="px-4 py-3 font-mono text-xs text-[#696969]">{report.vin || '—'}</td>
                <td className="px-4 py-3 text-[#696969]">{report.odometer ? report.odometer.toLocaleString() : '—'}</td>
                <td className="px-4 py-3">
                  {report.overall_condition ? (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${OVERALL_COLORS[report.overall_condition]}`}>
                      {OVERALL_LABELS[report.overall_condition]}
                    </span>
                  ) : <span className="text-[#696969]">—</span>}
                </td>
                <td className="px-4 py-3 text-[#696969]">
                  {report.est_recon_cost ? `$${Number(report.est_recon_cost).toLocaleString()}` : '—'}
                </td>
                <td className="px-4 py-3 text-[#696969] text-xs">
                  {new Date(report.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
