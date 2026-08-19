export interface SpotifyTokens {
  accessToken: string
  refreshToken: string
  /** Epoch ms at which accessToken expires. */
  expiresAt: number
}

export interface SpotifyImage {
  url: string
  width: number | null
  height: number | null
}

export interface SpotifyArtist {
  id: string
  name: string
}

export interface SpotifyAlbum {
  name: string
  images: SpotifyImage[]
  release_date: string
  release_date_precision: 'year' | 'month' | 'day'
}

export interface SpotifyTrack {
  id: string
  uri: string
  name: string
  duration_ms: number
  artists: SpotifyArtist[]
  album: SpotifyAlbum
  preview_url: string | null
}

export type SpotifyProduct = 'premium' | 'free' | 'open' | 'unknown'

export interface SpotifyUserProfile {
  id: string
  display_name: string | null
  email: string | null
  product: SpotifyProduct
}

export type SpotifyErrorKind =
  | 'not_authenticated'
  | 'premium_required'
  | 'rate_limited'
  | 'offline'
  | 'device_unavailable'
  | 'track_not_found'
  | 'invalid_track'
  | 'unknown'

export class SpotifyError extends Error {
  kind: SpotifyErrorKind
  status?: number
  retryAfterSeconds?: number

  constructor(kind: SpotifyErrorKind, message: string, status?: number, retryAfterSeconds?: number) {
    super(message)
    this.name = 'SpotifyError'
    this.kind = kind
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
  }
}

/** Derived, spoiler-year extracted from an album release_date. */
export function releaseYearOf(track: SpotifyTrack): number {
  const year = Number.parseInt(track.album.release_date.slice(0, 4), 10)
  return Number.isFinite(year) ? year : 0
}
