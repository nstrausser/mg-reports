export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { SECTIONS, OVERALL_LABELS, OVERALL_COLORS, FUEL_LABELS } from '@/types'
import CommentSection from '@/components/CommentSection'
import DeleteReportButton from '@/components/DeleteReportButton'
import Link from 'next/link'
import { Pencil, Printer } from 'lucide-react'

const RATING_COLORS: Record<string, string> = {
  G: 'bg-green-500',
  Y: 'bg-yellow-400',
  R: 'bg-[#DD1F2A]',
  NA: 'bg-gray-300',
}
const RATING_LABELS: Record<string, string> = { G: 'Good', Y: 'Monitor', R: 'Repair', NA: 'N/A' }

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()

  const { data: report } = await supabase
    .from('reports')
    .select('*, profiles(full_name, email)')
    .eq('id', id)
    .single()

  if (!report) notFound()

  const { data: comments } = await supabase
    .from('comments')
    .select('*, profiles(full_name, email, role)')
    .eq('report_id', id)
    .order('created_at', { ascending: true })

  const tirePositions = ['LF', 'RF', 'LR', 'RR']

  return (
    <div className="max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#212121]">
            {report.year_make_model_trim || 'Vehicle Report'}
          </h1>
          <div className="flex items-center gap-4 mt-1 text-sm text-[#696969]">
            {report.stock_number && <span>Stock #{report.stock_number}</span>}
            {report.vin && <span className="font-mono">{report.vin}</span>}
            {report.date_inspected && <span>{new Date(report.date_inspected + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 border border-gray-200 text-[#696969] px-3 py-2 rounded text-sm hover:bg-gray-50 transition-colors"
          >
            <Printer size={15} /> Print
          </button>
          {profile?.role === 'admin' && (
            <>
              <Link
                href={`/reports/${id}/edit`}
                className="flex items-center gap-2 border border-gray-200 text-[#212121] px-3 py-2 rounded text-sm hover:bg-gray-50 transition-colors"
              >
                <Pencil size={15} /> Edit
              </Link>
              <DeleteReportButton reportId={id} />
            </>
          )}
        </div>
      </div>

      {/* Vehicle Info Card */}
      <div className="bg-white rounded shadow-sm p-5 mb-5 grid grid-cols-4 gap-4">
        {[
          ['Color (Ext)', report.color_ext],
          ['Color (Int)', report.color_int],
          ['Odometer', report.odometer ? `${Number(report.odometer).toLocaleString()} mi` : null],
          ['Inspected By', report.inspected_by],
        ].map(([label, value]) => (
          <div key={label as string}>
            <div className="text-xs text-[#696969] uppercase tracking-wider font-semibold mb-1">{label}</div>
            <div className="text-sm font-medium text-[#212121]">{value || '—'}</div>
          </div>
        ))}
        {report.overall_condition && (
          <div>
            <div className="text-xs text-[#696969] uppercase tracking-wider font-semibold mb-1">Overall</div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${OVERALL_COLORS[report.overall_condition]}`}>
              {OVERALL_LABELS[report.overall_condition]}
            </span>
          </div>
        )}
        {report.est_recon_cost && (
          <div>
            <div className="text-xs text-[#696969] uppercase tracking-wider font-semibold mb-1">Est. Recon</div>
            <div className="text-sm font-semibold text-[#DD1F2A]">${Number(report.est_recon_cost).toLocaleString()}</div>
          </div>
        )}
        <div>
          <div className="text-xs text-[#696969] uppercase tracking-wider font-semibold mb-1">Fuel Level</div>
          <div className="text-sm font-medium text-[#212121]">
            {report.fuel_level != null ? FUEL_LABELS[report.fuel_level] : '—'}
          </div>
        </div>
      </div>

      {/* Tire & Brake Summary */}
      {(report.tire_data || report.brake_data) && (
        <div className="bg-white rounded shadow-sm p-5 mb-5">
          <div className="text-xs text-[#696969] uppercase tracking-wider font-semibold mb-3">Tires & Brakes</div>
          <div className="grid grid-cols-4 gap-3">
            {tirePositions.map(pos => (
              <div key={pos} className="border border-gray-100 rounded p-3">
                <div className="text-xs font-bold text-[#696969] uppercase tracking-wider mb-2">{pos}</div>
                <div className="text-xs text-[#696969]">Tread:
                  <span className="ml-1 font-semibold text-[#212121]">
                    {report.tire_data?.[pos]?.depth ? `${report.tire_data[pos].depth}/32` : '—'}
                  </span>
                </div>
                <div className="text-xs text-[#696969]">DOT:
                  <span className="ml-1 font-mono font-semibold text-[#212121]">
                    {report.tire_data?.[pos]?.dot || '—'}
                  </span>
                </div>
                <div className="text-xs text-[#696969]">Pads:
                  <span className="ml-1 font-semibold text-[#212121]">
                    {report.brake_data?.[pos]?.mm ? `${report.brake_data[pos].mm}mm` : '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inspection Sections */}
      {Object.entries(SECTIONS).map(([sectionKey, section]) => {
        const sectionItems = section.items.filter(item =>
          item.name !== 'Tires' && item.name !== 'Brake Pads' && item.name !== 'Fuel Level'
        )
        const hasData = sectionItems.some(item => report.inspection_data?.[item.n]?.rating)
        if (!hasData) return null

        return (
          <div key={sectionKey} className="bg-white rounded shadow-sm mb-4 overflow-hidden">
            <div className="bg-[#212121] text-white text-xs font-bold uppercase tracking-widest px-4 py-2.5">
              {section.label}
            </div>
            <div className="divide-y divide-gray-50">
              {sectionItems.map(item => {
                const data = report.inspection_data?.[item.n]
                if (!data?.rating) return null
                return (
                  <div key={item.n} className="flex items-start px-4 py-2.5 gap-4">
                    <div className="text-xs text-[#696969] font-bold w-5 shrink-0 pt-0.5">{item.n}</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-[#212121]">{item.name}</div>
                      {data.note && <div className="text-xs text-[#696969] mt-0.5">{data.note}</div>}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`w-2 h-2 rounded-full ${RATING_COLORS[data.rating]}`} />
                      <span className="text-xs font-medium text-[#696969]">{RATING_LABELS[data.rating]}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}

      {/* Items needing attention summary */}
      {(() => {
        const redItems = Object.entries(SECTIONS).flatMap(([, section]) =>
          section.items
            .filter(item => report.inspection_data?.[item.n]?.rating === 'R')
            .map(item => ({ ...item, note: report.inspection_data[item.n]?.note }))
        )
        if (redItems.length === 0) return null
        return (
          <div className="bg-white rounded shadow-sm mb-5 overflow-hidden border-l-4 border-[#DD1F2A]">
            <div className="px-4 py-3 border-b border-gray-100">
              <span className="text-sm font-semibold text-[#DD1F2A]">Items Requiring Attention ({redItems.length})</span>
            </div>
            <div className="divide-y divide-gray-50">
              {redItems.map(item => (
                <div key={item.n} className="flex items-start px-4 py-2.5 gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#DD1F2A] mt-1.5 shrink-0" />
                  <div>
                    <span className="text-sm font-medium text-[#212121]">{item.n}. {item.name}</span>
                    {item.note && <span className="text-sm text-[#696969] ml-2">— {item.note}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })()}

      {/* Comments */}
      <CommentSection reportId={id} comments={comments ?? []} currentUserId={user.id} currentUserRole={profile?.role ?? 'salesperson'} />
    </div>
  )
}
