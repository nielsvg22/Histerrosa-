import { useEffect, useRef, useState } from 'react'
import { BrowserQRCodeReader } from '@zxing/browser'
import type { IScannerControls } from '@zxing/browser'

interface QrScannerViewProps {
  onResult: (text: string) => void
  onPermissionDenied: () => void
}

/**
 * Live camera QR scanner. Prefers the rear camera (facingMode: environment)
 * for both iPhone Safari and Android Chrome. Stops itself the moment a code
 * is found so the caller doesn't get flooded with repeat detections.
 */
export function QrScannerView({ onResult, onPermissionDenied }: QrScannerViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const controlsRef = useRef<IScannerControls | null>(null)
  const scannedRef = useRef(false)
  const [starting, setStarting] = useState(true)

  useEffect(() => {
    const reader = new BrowserQRCodeReader(undefined, { delayBetweenScanAttempts: 250 })
    let cancelled = false

    reader
      .decodeFromConstraints(
        { video: { facingMode: { ideal: 'environment' } }, audio: false },
        videoRef.current ?? undefined,
        (result) => {
          if (cancelled || scannedRef.current || !result) return
          scannedRef.current = true
          controlsRef.current?.stop()
          onResult(result.getText())
        },
      )
      .then((controls) => {
        if (cancelled) {
          controls.stop()
          return
        }
        controlsRef.current = controls
        setStarting(false)
      })
      .catch(() => {
        if (!cancelled) onPermissionDenied()
      })

    return () => {
      cancelled = true
      controlsRef.current?.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-[2rem] bg-black">
      <video ref={videoRef} className="h-full w-full object-cover" muted playsInline />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-10">
        <div className="h-full w-full rounded-3xl border-4 border-white/30" />
      </div>
      {starting && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm font-medium text-white/70">
          Camera starten…
        </div>
      )}
    </div>
  )
}
