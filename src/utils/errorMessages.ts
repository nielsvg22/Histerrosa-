import type { SpotifyError, SpotifyErrorKind } from '../types/spotify'

// 'unknown' has no fixed copy here on purpose — those errors already carry a
// specific, user-facing message from where they were thrown (e.g. "Nog geen
// Spotify Client ID ingesteld"), which is more useful than a generic line.
const MESSAGES: Partial<Record<SpotifyErrorKind, string>> = {
  not_authenticated: 'Spotify is niet gekoppeld. Koppel je account om nummers af te spelen.',
  premium_required: 'Spotify Premium is vereist voor volledige afspeelfunctionaliteit.',
  rate_limited: 'Spotify vraagt om even te wachten. Probeer het zo weer.',
  offline: 'Geen internetverbinding.',
  device_unavailable: 'Geen actief afspeelapparaat gevonden. Open Spotify eenmalig op dit toestel en probeer opnieuw.',
  track_not_found: 'Dit nummer is niet gevonden op Spotify.',
  invalid_track: 'Dit is geen geldig Spotify-nummer.',
}

const FALLBACK = 'Er ging iets mis. Probeer het opnieuw.'

export function friendlyMessage(error: SpotifyError): string {
  return MESSAGES[error.kind] ?? error.message ?? FALLBACK
}
