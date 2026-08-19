import { useCallback, useEffect, useRef, useState } from 'react'
import { useSpotifyAuth } from '../context/SpotifyAuthContext'
import * as spotifyApi from '../services/spotifyApi'
import { PreviewAudioPlayer, type PlaybackSnapshot } from '../services/spotifyPlayer'
import { logApiError, logTrackId } from '../services/debugLog'
import { SpotifyError, type SpotifyTrack } from '../types/spotify'

export type PlaybackMode = 'full' | 'preview' | 'unavailable'
export type PlaybackStatus = 'loading' | 'playing' | 'paused' | 'error'

export interface PlaybackControls {
  toggle: () => void
  restart: () => void
  seek: (positionMs: number) => void
  setVolume: (volume01: number) => void
}

export interface UsePlaybackResult {
  status: PlaybackStatus
  mode: PlaybackMode | null
  track: SpotifyTrack | null
  positionMs: number
  durationMs: number
  error: SpotifyError | null
  controls: PlaybackControls
}

const TICK_MS = 200

export function usePlayback(trackId: string | null): UsePlaybackResult {
  const { isPremium, deviceId, webPlayer } = useSpotifyAuth()

  const [status, setStatus] = useState<PlaybackStatus>('loading')
  const [mode, setMode] = useState<PlaybackMode | null>(null)
  const [track, setTrack] = useState<SpotifyTrack | null>(null)
  const [error, setError] = useState<SpotifyError | null>(null)
  const [positionMs, setPositionMs] = useState(0)
  const [durationMs, setDurationMs] = useState(0)

  const previewRef = useRef<PreviewAudioPlayer | null>(null)
  const fullSnapshotRef = useRef<PlaybackSnapshot | null>(null)
  const modeRef = useRef<PlaybackMode | null>(null)

  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    if (!trackId) return
    let cancelled = false

    setStatus('loading')
    setMode(null)
    setTrack(null)
    setError(null)
    setPositionMs(0)
    setDurationMs(0)
    fullSnapshotRef.current = null

    async function start() {
      let fetchedTrack: SpotifyTrack
      try {
        fetchedTrack = await spotifyApi.getTrack(trackId as string)
      } catch (err) {
        const spotifyErr = err instanceof SpotifyError ? err : new SpotifyError('unknown', 'Onbekende fout.')
        logApiError(spotifyErr.kind, spotifyErr.message)
        if (!cancelled) {
          setError(spotifyErr)
          setStatus('error')
        }
        return
      }
      if (cancelled) return
      logTrackId(fetchedTrack.id)
      setTrack(fetchedTrack)

      const canPlayFull = isPremium && Boolean(deviceId) && Boolean(webPlayer)

      if (canPlayFull && deviceId && webPlayer) {
        setMode('full')
        setDurationMs(fetchedTrack.duration_ms)
        try {
          await spotifyApi.playTrackOnDevice(deviceId, fetchedTrack.uri)
          if (!cancelled) setStatus('playing')
        } catch (err) {
          const spotifyErr = err instanceof SpotifyError ? err : new SpotifyError('unknown', 'Kon niet afspelen.')
          logApiError(spotifyErr.kind, spotifyErr.message)
          if (!cancelled) {
            setError(spotifyErr)
            setStatus('error')
          }
        }
        return
      }

      if (fetchedTrack.preview_url) {
        setMode('preview')
        const preview = new PreviewAudioPlayer()
        previewRef.current = preview
        preview.load(fetchedTrack.preview_url)
        try {
          await preview.play()
          if (!cancelled) {
            setDurationMs(preview.durationMs)
            setStatus('playing')
          }
        } catch {
          if (!cancelled) {
            setError(new SpotifyError('unknown', 'Kon de preview niet afspelen.'))
            setStatus('error')
          }
        }
        return
      }

      setMode('unavailable')
      setError(
        new SpotifyError(
          'unknown',
          isPremium
            ? 'Geen afspeelmogelijkheid beschikbaar voor dit nummer.'
            : 'Geen preview beschikbaar. Koppel een Spotify Premium-account voor volledige afspeelfunctionaliteit.',
        ),
      )
      setStatus('error')
    }

    void start()

    return () => {
      cancelled = true
      if (previewRef.current) {
        previewRef.current.destroy()
        previewRef.current = null
      }
      if (modeRef.current === 'full') {
        webPlayer?.pause().catch(() => undefined)
      }
    }
  }, [trackId, isPremium, deviceId, webPlayer])

  useEffect(() => {
    if (mode !== 'full' || !webPlayer) return
    return webPlayer.onStateChange((snapshot) => {
      fullSnapshotRef.current = snapshot
      if (snapshot) {
        setDurationMs(snapshot.durationMs)
        setStatus(snapshot.paused ? 'paused' : 'playing')
      }
    })
  }, [mode, webPlayer])

  useEffect(() => {
    if (mode !== 'preview' || !previewRef.current) return
    const preview = previewRef.current
    const onEnded = () => setStatus('paused')
    const unsubEnded = preview.onEnded(onEnded)
    return unsubEnded
  }, [mode])

  useEffect(() => {
    if (!mode || mode === 'unavailable') return
    const id = window.setInterval(() => {
      if (mode === 'full') {
        const snap = fullSnapshotRef.current
        if (!snap) return
        const elapsed = snap.paused ? 0 : Date.now() - snap.observedAtMs
        setPositionMs(Math.min(snap.durationMs, snap.positionMs + elapsed))
      } else if (mode === 'preview' && previewRef.current) {
        setPositionMs(previewRef.current.positionMs)
      }
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [mode])

  const toggle = useCallback(() => {
    if (mode === 'full' && webPlayer) {
      if (status === 'playing') {
        webPlayer.pause().catch(() => undefined)
      } else {
        webPlayer.resume().catch(() => undefined)
      }
    } else if (mode === 'preview' && previewRef.current) {
      if (previewRef.current.paused) {
        previewRef.current.play().catch(() => undefined)
        setStatus('playing')
      } else {
        previewRef.current.pause()
        setStatus('paused')
      }
    }
  }, [mode, status, webPlayer])

  const seek = useCallback(
    (ms: number) => {
      if (mode === 'full' && webPlayer) {
        webPlayer.seek(ms).catch(() => undefined)
      } else if (mode === 'preview' && previewRef.current) {
        previewRef.current.seek(ms)
        setPositionMs(ms)
      }
    },
    [mode, webPlayer],
  )

  const restart = useCallback(() => {
    seek(0)
    if (status === 'paused') toggle()
  }, [seek, status, toggle])

  const setVolume = useCallback(
    (volume01: number) => {
      if (mode === 'full' && webPlayer) {
        webPlayer.setVolume(volume01).catch(() => undefined)
      } else if (mode === 'preview' && previewRef.current) {
        previewRef.current.setVolume(volume01)
      }
    },
    [mode, webPlayer],
  )

  return {
    status,
    mode,
    track,
    positionMs,
    durationMs,
    error,
    controls: { toggle, restart, seek, setVolume },
  }
}
