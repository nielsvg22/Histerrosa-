// Spotify Authorization Code Flow with PKCE.
//
// No client secret ever touches this codebase — PKCE (RFC 7636) lets a
// public client (this SPA) prove it owns the authorization request without
// one. Tokens live in localStorage so the game survives reloads/PWA
// restarts; the access token is short-lived and refreshed transparently.

import { generateCodeChallenge, generateCodeVerifier, generateState } from '../utils/pkce'
import { readJSON, remove, writeJSON } from '../utils/storage'
import { SpotifyError, type SpotifyTokens } from '../types/spotify'

const AUTHORIZE_ENDPOINT = 'https://accounts.spotify.com/authorize'
const TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token'

// No build-time configuration needed: the redirect URI is always wherever
// this app happens to be running, and the Client ID is entered once in the
// app's own Instellingen screen and kept in localStorage — nothing to set
// as a deploy-time environment variable.
export const REDIRECT_URI = `${window.location.origin}/callback`

const CLIENT_ID_KEY = 'spotify_client_id'

export function getClientId(): string | null {
  return readJSON<string | null>(CLIENT_ID_KEY, null)
}

export function setClientId(clientId: string): void {
  writeJSON(CLIENT_ID_KEY, clientId.trim())
}

export function clearClientId(): void {
  remove(CLIENT_ID_KEY)
}

// user-read-email/private: profile + product (premium/free) for the Debug
// page and the Premium gate. streaming + modify/read-playback-state: the
// Web Playback SDK and transferring/controlling playback.
export const SCOPES = [
  'streaming',
  'user-read-email',
  'user-read-private',
  'user-modify-playback-state',
  'user-read-playback-state',
]

const TOKENS_KEY = 'spotify_tokens'
const PKCE_KEY = 'spotify_pkce_verifier'
const STATE_KEY = 'spotify_pkce_state'

// Refresh a little before actual expiry so in-flight requests never race a
// token that dies mid-call.
const REFRESH_SKEW_MS = 60_000

interface TokenResponse {
  access_token: string
  token_type: string
  expires_in: number
  refresh_token?: string
  scope: string
}

function loadTokens(): SpotifyTokens | null {
  return readJSON<SpotifyTokens | null>(TOKENS_KEY, null)
}

function saveTokens(tokens: SpotifyTokens): void {
  writeJSON(TOKENS_KEY, tokens)
}

export function clearTokens(): void {
  remove(TOKENS_KEY)
}

export function isAuthenticated(): boolean {
  return loadTokens() !== null
}

export function hasClientId(): boolean {
  return Boolean(getClientId())
}

export async function beginLogin(): Promise<void> {
  const clientId = getClientId()
  if (!clientId) {
    throw new SpotifyError('unknown', 'Nog geen Spotify Client ID ingesteld. Ga naar Instellingen.')
  }
  if (!window.isSecureContext) {
    throw new SpotifyError(
      'unknown',
      'Spotify koppelen vereist een beveiligde verbinding (HTTPS). Open TuneTime via https:// of via 127.0.0.1.',
    )
  }

  const verifier = generateCodeVerifier()
  const challenge = await generateCodeChallenge(verifier)
  const state = generateState()

  sessionStorage.setItem(PKCE_KEY, verifier)
  sessionStorage.setItem(STATE_KEY, state)

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state,
    scope: SCOPES.join(' '),
  })

  window.location.assign(`${AUTHORIZE_ENDPOINT}?${params.toString()}`)
}

function tokensFromResponse(data: TokenResponse, previousRefreshToken?: string): SpotifyTokens {
  const refreshToken = data.refresh_token ?? previousRefreshToken
  if (!refreshToken) {
    throw new SpotifyError('unknown', 'Spotify gaf geen refresh token terug.')
  }
  return {
    accessToken: data.access_token,
    refreshToken,
    expiresAt: Date.now() + data.expires_in * 1000,
  }
}

/**
 * Call this from the /callback route with the redirect's query string.
 * Exchanges the authorization code for tokens and persists them.
 */
export async function handleAuthorizationCallback(search: URLSearchParams): Promise<void> {
  const error = search.get('error')
  if (error) {
    throw new SpotifyError('unknown', `Spotify-autorisatie geweigerd: ${error}`)
  }

  const code = search.get('code')
  const returnedState = search.get('state')
  const expectedState = sessionStorage.getItem(STATE_KEY)
  const verifier = sessionStorage.getItem(PKCE_KEY)

  sessionStorage.removeItem(STATE_KEY)
  sessionStorage.removeItem(PKCE_KEY)

  if (!code || !verifier || !returnedState || returnedState !== expectedState) {
    throw new SpotifyError('unknown', 'Ongeldige of verlopen Spotify-koppelpoging. Probeer opnieuw.')
  }
  const clientId = getClientId()
  if (!clientId) {
    throw new SpotifyError('unknown', 'Nog geen Spotify Client ID ingesteld. Ga naar Instellingen.')
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: REDIRECT_URI,
    client_id: clientId,
    code_verifier: verifier,
  })

  const response = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })

  if (!response.ok) {
    throw new SpotifyError('unknown', 'Spotify kon geen tokens uitgeven voor deze koppeling.', response.status)
  }

  const data = (await response.json()) as TokenResponse
  saveTokens(tokensFromResponse(data))
}

let refreshInFlight: Promise<SpotifyTokens> | null = null

async function refreshTokens(current: SpotifyTokens): Promise<SpotifyTokens> {
  const clientId = getClientId()
  if (!clientId) {
    throw new SpotifyError('unknown', 'Nog geen Spotify Client ID ingesteld. Ga naar Instellingen.')
  }

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: current.refreshToken,
    client_id: clientId,
  })

  let response: Response
  try {
    response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    })
  } catch {
    throw new SpotifyError('offline', 'Geen internetverbinding om Spotify opnieuw te verbinden.')
  }

  if (response.status === 400 || response.status === 401) {
    // Refresh token revoked/expired — the user needs to reconnect.
    clearTokens()
    throw new SpotifyError('not_authenticated', 'Spotify-koppeling verlopen. Koppel opnieuw.')
  }
  if (!response.ok) {
    throw new SpotifyError('unknown', 'Kon Spotify-token niet vernieuwen.', response.status)
  }

  const data = (await response.json()) as TokenResponse
  const tokens = tokensFromResponse(data, current.refreshToken)
  saveTokens(tokens)
  return tokens
}

/** Returns a currently-valid access token, refreshing first if needed. */
export async function getValidAccessToken(): Promise<string> {
  const tokens = loadTokens()
  if (!tokens) {
    throw new SpotifyError('not_authenticated', 'Nog geen Spotify-account gekoppeld.')
  }

  if (tokens.expiresAt - Date.now() > REFRESH_SKEW_MS) {
    return tokens.accessToken
  }

  if (!refreshInFlight) {
    refreshInFlight = refreshTokens(tokens).finally(() => {
      refreshInFlight = null
    })
  }
  const refreshed = await refreshInFlight
  return refreshed.accessToken
}

export function logout(): void {
  clearTokens()
}

function mask(token: string): string {
  if (token.length <= 10) return '••••••'
  return `${token.slice(0, 4)}…${token.slice(-4)}`
}

export interface TokenDebugInfo {
  hasTokens: boolean
  accessTokenMasked: string | null
  refreshTokenMasked: string | null
  expiresAt: number | null
  isExpired: boolean
}

/** Masked token status for the /debug page — never exposes full token values. */
export function getTokenDebugInfo(): TokenDebugInfo {
  const tokens = loadTokens()
  if (!tokens) {
    return { hasTokens: false, accessTokenMasked: null, refreshTokenMasked: null, expiresAt: null, isExpired: false }
  }
  return {
    hasTokens: true,
    accessTokenMasked: mask(tokens.accessToken),
    refreshTokenMasked: mask(tokens.refreshToken),
    expiresAt: tokens.expiresAt,
    isExpired: tokens.expiresAt <= Date.now(),
  }
}
