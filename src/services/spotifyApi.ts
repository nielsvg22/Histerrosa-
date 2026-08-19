// Thin wrapper around the Spotify Web API. Every call goes through
// `request`, which attaches a valid access token, retries once on a stale
// 401, and translates HTTP failures into typed SpotifyError instances so
// the UI can show a specific, non-technical message.

import { getValidAccessToken } from './spotifyAuth'
import { SpotifyError, type SpotifyTrack, type SpotifyUserProfile } from '../types/spotify'

const API_BASE = 'https://api.spotify.com/v1'

interface SpotifyApiErrorBody {
  error?: { status?: number; message?: string; reason?: string }
}

async function request<T>(path: string, init?: RequestInit, isRetry = false): Promise<T> {
  let token: string
  try {
    token = await getValidAccessToken()
  } catch (err) {
    if (err instanceof SpotifyError) throw err
    throw new SpotifyError('not_authenticated', 'Niet verbonden met Spotify.')
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    })
  } catch {
    throw new SpotifyError('offline', 'Geen internetverbinding.')
  }

  if (response.status === 401 && !isRetry) {
    // Access token was rejected mid-life (e.g. revoked) — force one retry.
    return request<T>(path, init, true)
  }

  if (response.status === 429) {
    const retryAfter = Number.parseInt(response.headers.get('Retry-After') ?? '2', 10)
    throw new SpotifyError('rate_limited', 'Spotify vraagt om even te wachten.', 429, retryAfter)
  }

  if (response.status === 404) {
    const body = await safeJson<SpotifyApiErrorBody>(response)
    if (body?.error?.reason === 'NO_ACTIVE_DEVICE') {
      throw new SpotifyError('device_unavailable', 'Geen actief afspeelapparaat gevonden.', 404)
    }
    throw new SpotifyError('track_not_found', 'Dit nummer is niet gevonden op Spotify.', 404)
  }

  if (response.status === 403) {
    const body = await safeJson<SpotifyApiErrorBody>(response)
    if (body?.error?.reason === 'PREMIUM_REQUIRED') {
      throw new SpotifyError('premium_required', 'Spotify Premium is vereist voor volledige afspeelfunctionaliteit.', 403)
    }
    throw new SpotifyError('unknown', body?.error?.message ?? 'Actie niet toegestaan door Spotify.', 403)
  }

  if (!response.ok) {
    const body = await safeJson<SpotifyApiErrorBody>(response)
    throw new SpotifyError('unknown', body?.error?.message ?? 'Onbekende Spotify-fout.', response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await safeJson<T>(response)) as T
}

async function safeJson<T>(response: Response): Promise<T | null> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text) as T
  } catch {
    return null
  }
}

export function getTrack(trackId: string): Promise<SpotifyTrack> {
  return request<SpotifyTrack>(`/tracks/${trackId}`)
}

export function getMe(): Promise<SpotifyUserProfile> {
  return request<SpotifyUserProfile>('/me')
}

export function transferPlayback(deviceId: string, play: boolean): Promise<void> {
  return request<void>('/me/player', {
    method: 'PUT',
    body: JSON.stringify({ device_ids: [deviceId], play }),
  })
}

export function playTrackOnDevice(deviceId: string, uri: string, positionMs = 0): Promise<void> {
  return request<void>(`/me/player/play?device_id=${encodeURIComponent(deviceId)}`, {
    method: 'PUT',
    body: JSON.stringify({ uris: [uri], position_ms: positionMs }),
  })
}

export function resumePlayback(deviceId: string): Promise<void> {
  return request<void>(`/me/player/play?device_id=${encodeURIComponent(deviceId)}`, {
    method: 'PUT',
  })
}

export function pausePlayback(deviceId: string): Promise<void> {
  return request<void>(`/me/player/pause?device_id=${encodeURIComponent(deviceId)}`, {
    method: 'PUT',
  })
}

export function seekPlayback(deviceId: string, positionMs: number): Promise<void> {
  return request<void>(
    `/me/player/seek?position_ms=${Math.max(0, Math.round(positionMs))}&device_id=${encodeURIComponent(deviceId)}`,
    { method: 'PUT' },
  )
}

export function setPlaybackVolume(deviceId: string, volumePercent: number): Promise<void> {
  const clamped = Math.min(100, Math.max(0, Math.round(volumePercent)))
  return request<void>(`/me/player/volume?volume_percent=${clamped}&device_id=${encodeURIComponent(deviceId)}`, {
    method: 'PUT',
  })
}
