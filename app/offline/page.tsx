'use client'
export default function OfflinePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5]">
      <div className="bg-white shadow-lg w-full max-w-sm p-10 flex flex-col items-center gap-6 text-center">
        <div className="text-3xl font-bold tracking-tight text-[#212121]">Marshall Goldman</div>
        <div className="w-12 border-t-2 border-[#DD1F2A]" />
        <div className="text-4xl">📡</div>
        <div>
          <div className="font-semibold text-[#212121] mb-1">You're offline</div>
          <div className="text-sm text-[#696969]">Check your connection and try again. Previously viewed reports may still be available.</div>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="w-full bg-[#212121] text-white rounded px-4 py-2.5 text-sm font-medium hover:bg-black transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  )
}
