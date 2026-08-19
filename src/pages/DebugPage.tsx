import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bug } from 'lucide-react'
import { AppShell } from '../components/AppShell'
import { GlassCard } from '../components/ui/GlassCard'
import { Button } from '../components/ui/Button'
import { useSpotifyAuth } from '../context/SpotifyAuthContext'
import { getDebugLog } from '../services/debugLog'
import { getTokenDebugInfo } from '../services/spotifyAuth'
import { extractSpotifyTrackId } from '../utils/qrParser'

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="text-white/40">{label}</span>
      <span className="text-right font-mono text-white/80 break-all">{value}</span>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <GlassCard className="w-full space-y-1 p-4">
      <h2 className="mb-1 text-xs font-bold uppercase tracking-wider text-brand-400">{title}</h2>
      {children}
    </GlassCard>
  )
}

export function DebugPage() {
  const navigate = useNavigate()
  const auth = useSpotifyAuth()
  const log = useMemo(() => getDebugLog(), [])
  const tokenInfo = useMemo(() => getTokenDebugInfo(), [])
  const [testInput, setTestInput] = useState('')

  function runPlaybackTest() {
    const parsed = extractSpotifyTrackId(testInput)
    if (!parsed) return
    navigate('/play', { state: { trackId: parsed.trackId } })
  }

  return (
    <AppShell>
      <div className="flex flex-1 flex-col gap-4 py-6 safe-bottom">
        <div className="flex items-center gap-2">
          <Bug className="h-5 w-5 text-accent-400" />
          <h1 className="text-xl font-bold text-white">Debug</h1>
        </div>

        <Section title="Spotify loginstatus">
          <Row label="Ingelogd" value={auth.isAuthenticated ? 'Ja' : 'Nee'} />
          <Row label="Naam" value={auth.profile?.display_name ?? '—'} />
          <Row label="Product" value={auth.profile?.product ?? '—'} />
          <Row label="Laden" value={auth.loading ? 'Ja' : 'Nee'} />
          <Row label="Client ID geconfigureerd" value={auth.hasClientId ? 'Ja' : 'Nee'} />
        </Section>

        <Section title="Device status">
          <Row label="Web Playback device" value={auth.deviceId ? 'Verbonden' : 'Niet verbonden'} />
          <Row label="Device ID" value={auth.deviceId ?? '—'} />
        </Section>

        <Section title="Tokenstatus (gemaskeerd)">
          <Row label="Tokens aanwezig" value={tokenInfo.hasTokens ? 'Ja' : 'Nee'} />
          <Row label="Access token" value={tokenInfo.accessTokenMasked ?? '—'} />
          <Row label="Refresh token" value={tokenInfo.refreshTokenMasked ?? '—'} />
          <Row label="Verloopt" value={tokenInfo.expiresAt ? new Date(tokenInfo.expiresAt).toLocaleTimeString('nl-NL') : '—'} />
          <Row label="Verlopen" value={tokenInfo.isExpired ? 'Ja' : 'Nee'} />
        </Section>

        <Section title="Laatste QR-scan">
          <Row label="Ruwe inhoud" value={log.lastQrRaw ?? '—'} />
          <Row label="Gedetecteerde track-ID" value={log.lastTrackId ?? '—'} />
        </Section>

        <Section title="Playback testen">
          <div className="flex gap-2 pt-1">
            <input
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              placeholder="Spotify track URL of URI"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none"
            />
            <Button size="md" onClick={runPlaybackTest}>
              Test
            </Button>
          </div>
        </Section>

        <Section title="API-errors">
          {log.apiErrors.length === 0 && <p className="text-sm text-white/40">Geen fouten gelogd.</p>}
          {log.apiErrors.map((e, i) => (
            <div key={i} className="border-b border-white/5 py-2 last:border-0">
              <p className="text-xs text-white/40">{new Date(e.timestamp).toLocaleTimeString('nl-NL')} · {e.kind}</p>
              <p className="text-sm text-white/70">{e.message}</p>
            </div>
          ))}
        </Section>
      </div>
    </AppShell>
  )
}
