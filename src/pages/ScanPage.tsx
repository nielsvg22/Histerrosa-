import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CameraOff, Keyboard, QrCode } from 'lucide-react'
import { AppShell } from '../components/AppShell'
import { QrScannerView } from '../components/QrScannerView'
import { PasteLinkForm } from '../components/PasteLinkForm'
import { ErrorState } from '../components/ErrorState'
import { Button } from '../components/ui/Button'
import { extractSpotifyTrackId } from '../utils/qrParser'
import { logQrScan } from '../services/debugLog'

type Mode = 'camera' | 'paste' | 'permission-denied'

export function ScanPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('camera')
  const [invalidQr, setInvalidQr] = useState(false)

  function goToTrack(trackId: string) {
    navigate('/play', { state: { trackId } })
  }

  function handleScanResult(raw: string) {
    logQrScan(raw)
    const parsed = extractSpotifyTrackId(raw)
    if (!parsed) {
      setInvalidQr(true)
      return
    }
    goToTrack(parsed.trackId)
  }

  return (
    <AppShell
      headerRight={
        <button onClick={() => navigate('/')} className="text-white/50 hover:text-white" aria-label="Terug">
          <ArrowLeft className="h-5 w-5" />
        </button>
      }
    >
      <div className="flex flex-1 flex-col items-center gap-6 py-6 safe-bottom">
        <div className="text-center">
          <h1 className="text-xl font-bold text-white">Scan kaart</h1>
          <p className="text-sm text-white/50">Richt de camera op de QR-code op je kaart</p>
        </div>

        {invalidQr && (
          <ErrorState
            icon={<QrCode className="h-7 w-7" />}
            title="Ongeldige QR-code"
            message="Deze QR-code bevat geen geldig Spotify-nummer."
            action={
              <Button size="md" onClick={() => setInvalidQr(false)}>
                Opnieuw proberen
              </Button>
            }
          />
        )}

        {!invalidQr && mode === 'camera' && (
          <QrScannerView onResult={handleScanResult} onPermissionDenied={() => setMode('permission-denied')} />
        )}

        {!invalidQr && mode === 'permission-denied' && (
          <ErrorState
            icon={<CameraOff className="h-7 w-7" />}
            title="Geen camera toestemming"
            message="TuneTime heeft toegang tot je camera nodig om kaarten te scannen. Plak in plaats daarvan de Spotify-link."
            action={
              <Button size="md" onClick={() => setMode('paste')}>
                Link plakken
              </Button>
            }
          />
        )}

        {!invalidQr && mode === 'paste' && <PasteLinkForm onSubmit={goToTrack} />}

        {!invalidQr && mode !== 'paste' && (
          <button
            onClick={() => setMode('paste')}
            className="flex items-center gap-2 text-sm font-medium text-white/40 hover:text-white/70"
          >
            <Keyboard className="h-4 w-4" />
            Camera werkt niet? Spotify-link plakken
          </button>
        )}

        {!invalidQr && mode === 'paste' && (
          <button onClick={() => setMode('camera')} className="text-sm font-medium text-white/40 hover:text-white/70">
            Terug naar camera
          </button>
        )}
      </div>
    </AppShell>
  )
}
