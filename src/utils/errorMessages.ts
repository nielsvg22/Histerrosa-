import type { SpotifyError, SpotifyErrorKind } from '../types/spotify'

const MESSAGES: Record<SpotifyErrorKind, string> = {
  not_authenticated: 'Spotify is niet gekoppeld. Koppel je account om nummers af te spelen.',
  premium_required: 'Spotify Premium is vereist voor volledige afspeelfunctionaliteit.',
  rate_limited: 'Spotify vraagt om even te wachten. Probeer het zo weer.',
  offline: 'Geen internetverbinding.',
  device_unavailable: 'Geen actief afspeelapparaat gevonden. Open Spotify eenmalig op dit toestel en probeer opnieuw.',
  track_not_found: 'Dit nummer is niet gevonden op Spotify.',
  invalid_track: 'Dit is geen geldig Spotify-nummer.',
  unknown: 'Er ging iets mis. Probeer het opnieuw.',
}

export function friendlyMessage(error: SpotifyError): string {
  return MESSAGES[error.kind] ?? error.message
}
