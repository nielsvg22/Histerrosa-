// PKCE (Proof Key for Code Exchange) helpers for the Spotify Authorization
// Code Flow. Everything here runs client-side; no client secret involved.

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  return bytes
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** RFC 7636 code_verifier: 43-128 char unreserved-character string. */
export function generateCodeVerifier(): string {
  return base64UrlEncode(randomBytes(64))
}

/** S256 code_challenge derived from a code_verifier. */
export async function generateCodeChallenge(verifier: string): Promise<string> {
  const data = new TextEncoder().encode(verifier)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return base64UrlEncode(new Uint8Array(digest))
}

/** Opaque random state string, used to protect the OAuth redirect against CSRF. */
export function generateState(): string {
  return base64UrlEncode(randomBytes(16))
}
