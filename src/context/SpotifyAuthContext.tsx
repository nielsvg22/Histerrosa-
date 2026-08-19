import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import * as spotifyAuth from '../services/spotifyAuth'
import * as spotifyApi from '../services/spotifyApi'
import { SpotifyWebPlayer } from '../services/spotifyPlayer'
import { SpotifyError, type SpotifyUserProfile } from '../types/spotify'

function toSpotifyError(err: unknown, fallbackMessage: string): SpotifyError {
  return err instanceof SpotifyError ? err : new SpotifyError('unknown', fallbackMessage)
}

interface SpotifyAuthValue {
  isAuthenticated: boolean
  profile: SpotifyUserProfile | null
  isPremium: boolean
  loading: boolean
  error: SpotifyError | null
  deviceId: string | null
  webPlayer: SpotifyWebPlayer | null
  clientId: string | null
  hasClientId: boolean
  login: () => void
  logout: () => void
  clearError: () => void
  saveClientId: (clientId: string) => void
  clearClientId: () => void
  /** Re-reads token storage — call after the /callback route stores new tokens. */
  refreshAuthState: () => void
}

const SpotifyAuthContext = createContext<SpotifyAuthValue | null>(null)

export function SpotifyAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(spotifyAuth.isAuthenticated())
  const [profile, setProfile] = useState<SpotifyUserProfile | null>(null)
  const [loading, setLoading] = useState(spotifyAuth.isAuthenticated())
  const [error, setError] = useState<SpotifyError | null>(null)
  const [deviceId, setDeviceId] = useState<string | null>(null)
  const [webPlayer, setWebPlayer] = useState<SpotifyWebPlayer | null>(null)
  const [clientId, setClientIdState] = useState<string | null>(spotifyAuth.getClientId())

  const isPremium = profile?.product === 'premium'

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    spotifyApi
      .getMe()
      .then((me) => {
        if (!cancelled) setProfile(me)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        if (err instanceof SpotifyError && err.kind === 'not_authenticated') {
          setIsAuthenticated(false)
        } else {
          setError(toSpotifyError(err, 'Kon Spotify-profiel niet ophalen.'))
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated || !isPremium) return

    const player = new SpotifyWebPlayer()
    let cancelled = false

    player
      .connect(spotifyAuth.getValidAccessToken)
      .then((id) => {
        if (cancelled) return
        setWebPlayer(player)
        setDeviceId(id)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(toSpotifyError(err, 'Kon geen verbinding maken met de Spotify-speler.'))
      })

    return () => {
      cancelled = true
      player.disconnect()
      setWebPlayer(null)
      setDeviceId(null)
    }
  }, [isAuthenticated, isPremium])

  const login = useCallback(() => {
    setError(null)
    spotifyAuth.beginLogin().catch((err: unknown) => {
      setError(toSpotifyError(err, 'Koppelen met Spotify is mislukt. Controleer je internetverbinding en probeer opnieuw.'))
    })
  }, [])

  const logout = useCallback(() => {
    spotifyAuth.logout()
    setIsAuthenticated(false)
    setProfile(null)
    setDeviceId(null)
    webPlayer?.disconnect()
    setWebPlayer(null)
  }, [webPlayer])

  const clearError = useCallback(() => setError(null), [])

  const saveClientId = useCallback((id: string) => {
    spotifyAuth.setClientId(id)
    setClientIdState(spotifyAuth.getClientId())
  }, [])

  const clearClientIdAction = useCallback(() => {
    spotifyAuth.clearClientId()
    setClientIdState(null)
  }, [])

  // Called by CallbackPage after a successful code exchange to flip
  // isAuthenticated, which triggers the profile-fetch effect above.
  const refreshAuthState = useCallback(() => {
    setIsAuthenticated(spotifyAuth.isAuthenticated())
  }, [])

  const value = useMemo<SpotifyAuthValue>(
    () => ({
      isAuthenticated,
      profile,
      isPremium,
      loading,
      error,
      deviceId,
      webPlayer,
      clientId,
      hasClientId: clientId !== null,
      login,
      logout,
      clearError,
      saveClientId,
      clearClientId: clearClientIdAction,
      refreshAuthState,
    }),
    [
      isAuthenticated,
      profile,
      isPremium,
      loading,
      error,
      deviceId,
      webPlayer,
      clientId,
      login,
      logout,
      clearError,
      saveClientId,
      clearClientIdAction,
      refreshAuthState,
    ],
  )

  return <SpotifyAuthContext.Provider value={value}>{children}</SpotifyAuthContext.Provider>
}

export function useSpotifyAuth(): SpotifyAuthValue {
  const ctx = useContext(SpotifyAuthContext)
  if (!ctx) throw new Error('useSpotifyAuth must be used within a SpotifyAuthProvider')
  return ctx
}
