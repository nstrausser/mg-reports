'use client'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'

export default function DeleteReportButton({ reportId }: { reportId: string }) {
  const router = useRouter()
  const supabase = createClient()

  const handleDelete = async () => {
    if (!confirm('Delete this report? This cannot be undone.')) return
    await supabase.from('reports').delete().eq('id', reportId)
    router.push('/reports')
  }

  return (
    <button
      onClick={handleDelete}
      className="flex items-center gap-2 border border-red-200 text-[#DD1F2A] px-3 py-2 rounded text-sm hover:bg-red-50 transition-colors"
    >
      <Trash2 size={15} /> Delete
    </button>
  )
}
