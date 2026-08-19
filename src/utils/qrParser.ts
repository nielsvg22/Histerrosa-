// Parses whatever text a QR code (or a pasted link) contains and extracts a
// Spotify track ID from it. Accepts open.spotify.com track URLs (with or
// without locale prefixes / query strings) and spotify:track: URIs.

const SPOTIFY_ID_RE = /^[a-zA-Z0-9]{22}$/

const URL_TRACK_RE = /open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([a-zA-Z0-9]{22})/
const URI_TRACK_RE = /spotify:track:([a-zA-Z0-9]{22})/

export interface ParsedSpotifyTrack {
  trackId: string
}

/** Returns the track ID, or null if the input contains no valid Spotify track reference. */
export function extractSpotifyTrackId(rawInput: string): ParsedSpotifyTrack | null {
  const input = rawInput.trim()
  if (!input) return null

  const uriMatch = URI_TRACK_RE.exec(input)
  if (uriMatch && SPOTIFY_ID_RE.test(uriMatch[1])) {
    return { trackId: uriMatch[1] }
  }

  const urlMatch = URL_TRACK_RE.exec(input)
  if (urlMatch && SPOTIFY_ID_RE.test(urlMatch[1])) {
    return { trackId: urlMatch[1] }
  }

  return null
}

export function isValidSpotifyTrackId(id: string): boolean {
  return SPOTIFY_ID_RE.test(id)
}
