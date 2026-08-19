import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import * as spotifyAuth from '../services/spotifyAuth'
import * as spotifyApi from '../services/spotifyApi'
import { SpotifyWebPlayer } from '../services/spotifyPlayer'
import { SpotifyError, type SpotifyUserProfile } from '../types/spotify'

interface SpotifyAuthValue {
  isAuthenticated: boolean
  profile: SpotifyUserProfile | null
  isPremium: boolean
  loading: boolean
  error: SpotifyError | null
  deviceId: string | null
  webPlayer: SpotifyWebPlayer | null
  hasClientId: boolean
  login: () => void
  logout: () => void
  clearError: () => void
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
        } else if (err instanceof SpotifyError) {
          setError(err)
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
        if (!cancelled && err instanceof SpotifyError) setError(err)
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
      if (err instanceof SpotifyError) setError(err)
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
      hasClientId: spotifyAuth.hasClientId(),
      login,
      logout,
      clearError,
      refreshAuthState,
    }),
    [isAuthenticated, profile, isPremium, loading, error, deviceId, webPlayer, login, logout, clearError, refreshAuthState],
  )

  return <SpotifyAuthContext.Provider value={value}>{children}</SpotifyAuthContext.Provider>
}

export function useSpotifyAuth(): SpotifyAuthValue {
  const ctx = useContext(SpotifyAuthContext)
  if (!ctx) throw new Error('useSpotifyAuth must be used within a SpotifyAuthProvider')
  return ctx
}
