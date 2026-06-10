'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import { BrowserBarcodeReader, IScannerControls } from '@zxing/browser'
import { ScanLine, X, Camera, CameraOff } from 'lucide-react'

interface Props {
  onScan: (vin: string) => void
  onClose: () => void
}

export default function VinScanner({ onScan, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const controlsRef = useRef<IScannerControls | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [selectedDevice, setSelectedDevice] = useState<string>('')
  const [scanning, setScanning] = useState(false)

  // Enumerate cameras
  useEffect(() => {
    BrowserBarcodeReader.listVideoInputDevices().then(devs => {
      setDevices(devs)
      // Prefer rear camera
      const rear = devs.find(d => /back|rear|environment/i.test(d.label))
      setSelectedDevice(rear?.deviceId ?? devs[0]?.deviceId ?? '')
    }).catch(() => setError('Camera access denied'))
  }, [])

  const startScanning = useCallback(async (deviceId: string) => {
    if (!videoRef.current || !deviceId) return
    setError(null)
    setScanning(true)

    // Stop any existing stream
    controlsRef.current?.stop()

    try {
      const reader = new BrowserBarcodeReader(undefined, {
        delayBetweenScanAttempts: 150,
      })
      const controls = await reader.decodeFromVideoDevice(
        deviceId,
        videoRef.current,
        (result, err) => {
          if (result) {
            const text = result.getText().replace(/[^A-HJ-NPR-Z0-9]/gi, '').toUpperCase()
            if (text.length === 17) {
              controls.stop()
              onScan(text)
              onClose()
            }
          }
        }
      )
      controlsRef.current = controls
    } catch (e: any) {
      setError(e?.message ?? 'Could not start camera')
      setScanning(false)
    }
  }, [onScan, onClose])

  useEffect(() => {
    if (selectedDevice) startScanning(selectedDevice)
    return () => { controlsRef.current?.stop() }
  }, [selectedDevice, startScanning])

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg w-full max-w-md overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ScanLine size={18} className="text-[#DD1F2A]" />
            <span className="font-semibold text-[#212121] text-sm">Scan VIN Barcode</span>
          </div>
          <button onClick={onClose} className="text-[#696969] hover:text-[#212121] transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Camera switcher */}
        {devices.length > 1 && (
          <div className="px-4 py-2 border-b border-gray-100">
            <select
              value={selectedDevice}
              onChange={e => setSelectedDevice(e.target.value)}
              className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 outline-none focus:border-[#DD1F2A]"
            >
              {devices.map(d => (
                <option key={d.deviceId} value={d.deviceId}>{d.label || `Camera ${d.deviceId.slice(0, 6)}`}</option>
              ))}
            </select>
          </div>
        )}

        {/* Video */}
        <div className="relative bg-black aspect-video">
          <video ref={videoRef} className="w-full h-full object-cover" />
          {/* Scan overlay */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-4/5 h-16 border-2 border-white/80 rounded relative">
              <div className="absolute inset-x-0 top-1/2 h-px bg-[#DD1F2A] opacity-80 animate-pulse" />
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#DD1F2A] -translate-x-px -translate-y-px rounded-tl" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#DD1F2A] translate-x-px -translate-y-px rounded-tr" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#DD1F2A] -translate-x-px translate-y-px rounded-bl" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#DD1F2A] translate-x-px translate-y-px rounded-br" />
            </div>
          </div>
        </div>

        <div className="px-4 py-3">
          {error ? (
            <div className="flex items-center gap-2 text-[#DD1F2A] text-xs">
              <CameraOff size={14} /> {error}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[#696969] text-xs">
              <Camera size={14} />
              {scanning ? 'Align the VIN barcode inside the frame…' : 'Starting camera…'}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
