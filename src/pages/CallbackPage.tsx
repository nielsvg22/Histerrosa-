import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { AppShell } from '../components/AppShell'
import { ErrorState } from '../components/ErrorState'
import { Button } from '../components/ui/Button'
import { useSpotifyAuth } from '../context/SpotifyAuthContext'
import * as spotifyAuth from '../services/spotifyAuth'
import { SpotifyError } from '../types/spotify'

export function CallbackPage() {
  const navigate = useNavigate()
  const { refreshAuthState } = useSpotifyAuth()
  const [error, setError] = useState<SpotifyError | null>(null)

  useEffect(() => {
    const search = new URLSearchParams(window.location.search)
    spotifyAuth
      .handleAuthorizationCallback(search)
      .then(() => {
        refreshAuthState()
        navigate('/', { replace: true })
      })
      .catch((err: unknown) => {
        setError(err instanceof SpotifyError ? err : new SpotifyError('unknown', 'Koppelen met Spotify is mislukt.'))
      })
    // Runs once for the single redirect this route ever handles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AppShell showHeader={false}>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 safe-top safe-bottom">
        {error ? (
          <ErrorState
            icon={<AlertTriangle className="h-7 w-7" />}
            title="Koppelen mislukt"
            message={error.message}
            action={
              <Button size="md" onClick={() => navigate('/', { replace: true })}>
                Terug naar start
              </Button>
            }
          />
        ) : (
          <p className="text-white/60">Spotify koppelen…</p>
        )}
      </div>
    </AppShell>
  )
}
