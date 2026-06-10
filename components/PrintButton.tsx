'use client'
import { Printer } from 'lucide-react'

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="flex items-center gap-2 border border-gray-200 text-[#696969] px-3 py-2 rounded text-sm hover:bg-gray-50 transition-colors"
    >
      <Printer size={15} /> Print
    </button>
  )
}
