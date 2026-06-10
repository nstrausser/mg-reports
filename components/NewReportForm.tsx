'use client'
import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { SECTIONS, Rating, FUEL_LABELS } from '@/types'
import { Save, ChevronDown, ScanLine, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'

// Lazy-load camera scanner (pulls in heavy zxing bundle only when opened)
const VinScanner = dynamic(() => import('./VinScanner'), { ssr: false })

const RATING_OPTIONS: { value: Rating; label: string; color: string }[] = [
  { value: 'G', label: 'G', color: 'bg-green-500 text-white border-green-500' },
  { value: 'Y', label: 'Y', color: 'bg-yellow-400 text-white border-yellow-400' },
  { value: 'R', label: 'R', color: 'bg-[#DD1F2A] text-white border-[#DD1F2A]' },
  { value: 'NA', label: 'N/A', color: 'bg-gray-400 text-white border-gray-400' },
]

const TIRE_POSITIONS = ['LF', 'RF', 'LR', 'RR']

type DecodeStatus = 'idle' | 'loading' | 'ok' | 'error'

export default function NewReportForm() {
  const router = useRouter()
  const supabase = createClient()
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [decodeStatus, setDecodeStatus] = useState<DecodeStatus>('idle')

  // Vehicle info
  const [vehicle, setVehicle] = useState({
    year_make_model_trim: '', color_ext: '', color_int: '',
    odometer: '', vin: '', stock_number: '',
    date_inspected: new Date().toISOString().split('T')[0],
    inspected_by: '',
  })

  const [items, setItems] = useState<Record<number, { rating: Rating; note: string }>>({})

  const [tires, setTires] = useState<Record<string, { depth: string; dot: string }>>({
    LF: { depth: '', dot: '' }, RF: { depth: '', dot: '' },
    LR: { depth: '', dot: '' }, RR: { depth: '', dot: '' },
  })

  const [brakes, setBrakes] = useState<Record<string, { mm: string }>>({
    LF: { mm: '' }, RF: { mm: '' }, LR: { mm: '' }, RR: { mm: '' },
  })

  const [fuelLevel, setFuelLevel] = useState<number | null>(null)
  const [overall, setOverall] = useState<string>('')
  const [estRecon, setEstRecon] = useState('')

  // --- VIN decode via NHTSA ---
  const decodeVin = useCallback(async (vin: string) => {
    const cleaned = vin.trim().toUpperCase()
    if (cleaned.length !== 17) return
    setDecodeStatus('loading')
    try {
      const res = await fetch(
        `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${cleaned}?format=json`
      )
      const json = await res.json()
      const r = json?.Results?.[0]
      if (!r || r.ErrorCode !== '0') { setDecodeStatus('error'); return }

      const year = r.ModelYear ?? ''
      const make = r.Make ? r.Make.charAt(0) + r.Make.slice(1).toLowerCase() : ''
      const model = r.Model ?? ''
      const trim = r.Trim ?? ''
      const ymmt = [year, make, model, trim].filter(Boolean).join(' ')

      setVehicle(v => ({
        ...v,
        vin: cleaned,
        year_make_model_trim: v.year_make_model_trim || ymmt,
      }))
      setDecodeStatus('ok')
    } catch {
      setDecodeStatus('error')
    }
  }, [])

  const handleVinChange = (val: string) => {
    setVehicle(v => ({ ...v, vin: val.toUpperCase() }))
    setDecodeStatus('idle')
    if (val.length === 17) decodeVin(val)
  }

  const handleVinScan = (vin: string) => {
    setVehicle(v => ({ ...v, vin }))
    decodeVin(vin)
  }

  // --- Inspection ---
  const setRating = (n: number, rating: Rating) =>
    setItems(prev => ({ ...prev, [n]: { ...prev[n], rating, note: prev[n]?.note ?? '' } }))

  const setNote = (n: number, note: string) =>
    setItems(prev => ({ ...prev, [n]: { ...prev[n], note, rating: prev[n]?.rating ?? null } }))

  // --- Save ---
  const handleSave = async () => {
    setSaving(true)
    setSaveError(null)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const payload = {
      created_by: user.id,
      year_make_model_trim: vehicle.year_make_model_trim,
      color_ext: vehicle.color_ext,
      color_int: vehicle.color_int,
      odometer: vehicle.odometer ? parseInt(vehicle.odometer) : null,
      vin: vehicle.vin,
      stock_number: vehicle.stock_number,
      date_inspected: vehicle.date_inspected,
      inspected_by: vehicle.inspected_by,
      overall_condition: overall || null,
      est_recon_cost: estRecon ? parseFloat(estRecon) : null,
      inspection_data: items,
      tire_data: Object.fromEntries(
        TIRE_POSITIONS.map(pos => [pos, {
          depth: tires[pos].depth ? parseInt(tires[pos].depth) : null,
          dot: tires[pos].dot,
        }])
      ),
      brake_data: Object.fromEntries(
        TIRE_POSITIONS.map(pos => [pos, { mm: brakes[pos].mm ? parseInt(brakes[pos].mm) : null }])
      ),
      fuel_level: fuelLevel,
    }

    const { data, error } = await supabase.from('reports').insert(payload).select('id').single()
    setSaving(false)
    if (error) {
      setSaveError(error.message)
    } else if (data) {
      router.push(`/reports/${data.id}`)
    }
  }

  return (
    <div className="max-w-4xl">
      {scannerOpen && (
        <VinScanner onScan={handleVinScan} onClose={() => setScannerOpen(false)} />
      )}

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#212121]">New Inbound Condition Report</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-[#DD1F2A] text-white px-5 py-2.5 rounded font-medium hover:bg-[#c41a24] transition-colors disabled:opacity-50"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {saving ? 'Saving...' : 'Save Report'}
        </button>
      </div>

      {saveError && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-[#DD1F2A] text-sm px-4 py-3 rounded">
          <AlertCircle size={15} /> {saveError}
        </div>
      )}

      {/* Vehicle Info */}
      <div className="bg-white rounded shadow-sm p-5 mb-5">
        <div className="text-xs font-bold uppercase tracking-widest text-[#696969] mb-4">Vehicle Information</div>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-[#696969] uppercase tracking-wider mb-1">Year / Make / Model / Trim</label>
            <input value={vehicle.year_make_model_trim}
              onChange={e => setVehicle(v => ({ ...v, year_make_model_trim: e.target.value }))}
              placeholder="e.g. 2022 Ferrari 296 GTB Assetto Fiorano"
              className="w-full border border-gray-200 rounded px-3 py-2 text-sm outline-none focus:border-[#DD1F2A]" />
          </div>

          {/* VIN field with scanner button */}
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-semibold text-[#696969] uppercase tracking-wider mb-1">VIN</label>
            <div className="relative flex gap-2">
              <div className="relative flex-1">
                <input
                  value={vehicle.vin}
                  onChange={e => handleVinChange(e.target.value)}
                  placeholder="17-digit VIN"
                  maxLength={17}
                  className={`w-full border rounded px-3 py-2 text-sm outline-none font-mono pr-8 ${
                    decodeStatus === 'ok' ? 'border-green-400 focus:border-green-400' :
                    decodeStatus === 'error' ? 'border-yellow-400 focus:border-yellow-400' :
                    'border-gray-200 focus:border-[#DD1F2A]'
                  }`}
                />
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                  {decodeStatus === 'loading' && <Loader2 size={14} className="animate-spin text-[#696969]" />}
                  {decodeStatus === 'ok' && <CheckCircle2 size={14} className="text-green-500" />}
                  {decodeStatus === 'error' && <AlertCircle size={14} className="text-yellow-500" />}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                title="Scan VIN barcode"
                className="shrink-0 flex items-center gap-1.5 border border-gray-200 rounded px-3 py-2 text-xs font-medium text-[#696969] hover:border-[#DD1F2A] hover:text-[#DD1F2A] transition-colors"
              >
                <ScanLine size={15} /> Scan
              </button>
            </div>
            {decodeStatus === 'ok' && (
              <p className="text-xs text-green-600 mt-1">VIN decoded — Year/Make/Model pre-filled</p>
            )}
            {decodeStatus === 'error' && (
              <p className="text-xs text-yellow-600 mt-1">Could not decode VIN — please enter details manually</p>
            )}
          </div>

          {[
            ['Stock #', 'stock_number', '', ''],
            ['Color (Ext)', 'color_ext', 'e.g. Rosso Corsa', ''],
            ['Color (Int)', 'color_int', 'e.g. Black', ''],
            ['Odometer', 'odometer', 'miles', ''],
            ['Inspected By', 'inspected_by', '', ''],
          ].map(([label, key, placeholder]) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-[#696969] uppercase tracking-wider mb-1">{label}</label>
              <input
                value={(vehicle as any)[key]}
                onChange={e => setVehicle(v => ({ ...v, [key]: e.target.value }))}
                placeholder={placeholder}
                className="w-full border border-gray-200 rounded px-3 py-2 text-sm outline-none focus:border-[#DD1F2A]"
              />
            </div>
          ))}
          <div>
            <label className="block text-xs font-semibold text-[#696969] uppercase tracking-wider mb-1">Date Inspected</label>
            <input type="date" value={vehicle.date_inspected}
              onChange={e => setVehicle(v => ({ ...v, date_inspected: e.target.value }))}
              className="w-full border border-gray-200 rounded px-3 py-2 text-sm outline-none focus:border-[#DD1F2A]" />
          </div>
        </div>
      </div>

      {/* Tires */}
      <div className="bg-white rounded shadow-sm p-5 mb-5">
        <div className="text-xs font-bold uppercase tracking-widest text-[#696969] mb-4">Tires</div>
        <div className="grid grid-cols-4 gap-4">
          {TIRE_POSITIONS.map(pos => (
            <div key={pos} className="border border-gray-100 rounded p-3">
              <div className="text-xs font-bold text-[#212121] uppercase tracking-wider mb-3">{pos}</div>
              <div className="mb-2">
                <label className="text-xs text-[#696969] mb-1 block">Tread Depth</label>
                <div className="relative">
                  <select value={tires[pos].depth}
                    onChange={e => setTires(t => ({ ...t, [pos]: { ...t[pos], depth: e.target.value } }))}
                    className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm outline-none focus:border-[#DD1F2A] appearance-none pr-6">
                    <option value="">—</option>
                    {Array.from({ length: 11 }, (_, i) => i + 2).map(n => (
                      <option key={n} value={n}>{n}/32</option>
                    ))}
                  </select>
                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#696969] pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="text-xs text-[#696969] mb-1 block">DOT Code</label>
                <input maxLength={4} placeholder="0000" value={tires[pos].dot}
                  onChange={e => setTires(t => ({ ...t, [pos]: { ...t[pos], dot: e.target.value } }))}
                  className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm outline-none focus:border-[#DD1F2A] font-mono text-center" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Brakes */}
      <div className="bg-white rounded shadow-sm p-5 mb-5">
        <div className="text-xs font-bold uppercase tracking-widest text-[#696969] mb-4">Brake Pad Thickness</div>
        <div className="grid grid-cols-4 gap-4">
          {TIRE_POSITIONS.map(pos => (
            <div key={pos} className="border border-gray-100 rounded p-3">
              <div className="text-xs font-bold text-[#212121] uppercase tracking-wider mb-3">{pos}</div>
              <div className="relative">
                <select value={brakes[pos].mm}
                  onChange={e => setBrakes(b => ({ ...b, [pos]: { mm: e.target.value } }))}
                  className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm outline-none focus:border-[#DD1F2A] appearance-none pr-6">
                  <option value="">—</option>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(n => (
                    <option key={n} value={n}>{n}mm</option>
                  ))}
                </select>
                <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#696969] pointer-events-none" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fuel */}
      <div className="bg-white rounded shadow-sm p-5 mb-5">
        <div className="text-xs font-bold uppercase tracking-widest text-[#696969] mb-4">Fuel Level</div>
        <div className="flex gap-2">
          {FUEL_LABELS.map((label, i) => (
            <button key={i} onClick={() => setFuelLevel(fuelLevel === i ? null : i)}
              className={`flex-1 py-2 rounded text-sm font-medium border transition-colors ${
                fuelLevel === i
                  ? 'bg-[#212121] text-white border-[#212121]'
                  : 'border-gray-200 text-[#696969] hover:border-[#212121]'
              }`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Inspection Items */}
      {Object.entries(SECTIONS).map(([sectionKey, section]) => (
        <div key={sectionKey} className="bg-white rounded shadow-sm mb-4 overflow-hidden">
          <div className="bg-[#212121] text-white text-xs font-bold uppercase tracking-widest px-4 py-2.5">
            {section.label}
          </div>
          <div className="divide-y divide-gray-50">
            {section.items.map(item => {
              const current = items[item.n]
              if (item.name === 'Tires' || item.name === 'Brake Pads' || item.name === 'Fuel Level') return null

              return (
                <div key={item.n} className="flex items-start px-4 py-2.5 gap-4">
                  <div className="text-xs text-[#696969] font-bold w-5 shrink-0 pt-2">{item.n}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[#212121]">{item.name}</div>
                    {item.sub && <div className="text-xs text-[#696969]">{item.sub}</div>}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {RATING_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setRating(item.n, current?.rating === opt.value ? null : opt.value)}
                        className={`w-9 h-8 rounded text-xs font-bold border transition-colors ${
                          current?.rating === opt.value
                            ? opt.color
                            : 'border-gray-200 text-[#696969] hover:border-gray-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <input
                    value={current?.note ?? ''}
                    onChange={e => setNote(item.n, e.target.value)}
                    placeholder="Note..."
                    className="w-48 border-b border-gray-200 px-1 py-1 text-xs outline-none focus:border-[#DD1F2A] shrink-0"
                  />
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {/* Overall Condition */}
      <div className="bg-white rounded shadow-sm p-5 mb-6">
        <div className="text-xs font-bold uppercase tracking-widest text-[#696969] mb-4">Overall Condition</div>
        <div className="flex gap-3 mb-4">
          {[
            { value: 'retail-ready', label: 'Retail Ready', active: 'bg-green-500 text-white border-green-500' },
            { value: 'minor-recon', label: 'Minor Recon', active: 'bg-yellow-400 text-white border-yellow-400' },
            { value: 'major-recon', label: 'Major Recon', active: 'bg-orange-500 text-white border-orange-500' },
            { value: 'wholesale', label: 'Wholesale / Pass', active: 'bg-[#DD1F2A] text-white border-[#DD1F2A]' },
          ].map(opt => (
            <button key={opt.value} onClick={() => setOverall(overall === opt.value ? '' : opt.value)}
              className={`flex-1 py-2.5 rounded text-sm font-medium border transition-colors ${
                overall === opt.value ? opt.active : 'border-gray-200 text-[#696969] hover:border-gray-400'
              }`}>
              {opt.label}
            </button>
          ))}
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#696969] uppercase tracking-wider mb-1">Est. Recon Cost</label>
          <div className="relative w-48">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#696969] text-sm">$</span>
            <input value={estRecon} onChange={e => setEstRecon(e.target.value)} placeholder="0.00"
              className="w-full border border-gray-200 rounded pl-6 pr-3 py-2 text-sm outline-none focus:border-[#DD1F2A]" />
          </div>
        </div>
      </div>

      {saveError && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-[#DD1F2A] text-sm px-4 py-3 rounded">
          <AlertCircle size={15} /> {saveError}
        </div>
      )}

      <div className="flex justify-end pb-8">
        <button onClick={handleSave} disabled={saving}
          className="flex items-center gap-2 bg-[#DD1F2A] text-white px-8 py-3 rounded font-medium hover:bg-[#c41a24] transition-colors disabled:opacity-50 text-sm">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {saving ? 'Saving...' : 'Save Report'}
        </button>
      </div>
    </div>
  )
}
