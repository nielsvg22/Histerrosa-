import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, ExternalLink, KeyRound } from 'lucide-react'
import { AppShell } from '../components/AppShell'
import { GlassCard } from '../components/ui/GlassCard'
import { Button } from '../components/ui/Button'
import { useSpotifyAuth } from '../context/SpotifyAuthContext'
import { REDIRECT_URI } from '../services/spotifyAuth'

export function SettingsPage() {
  const navigate = useNavigate()
  const auth = useSpotifyAuth()
  const [input, setInput] = useState(auth.clientId ?? '')
  const [saved, setSaved] = useState(false)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed) return
    auth.saveClientId(trimmed)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2000)
  }

  return (
    <AppShell
      headerRight={
        <button onClick={() => navigate('/')} className="text-white/50 hover:text-white" aria-label="Terug">
          <ArrowLeft className="h-5 w-5" />
        </button>
      }
    >
      <div className="flex flex-1 flex-col gap-6 py-6 safe-bottom">
        <div>
          <h1 className="text-xl font-bold text-white">Instellingen</h1>
          <p className="text-sm text-white/50">Koppel TuneTime aan jouw eigen Spotify-app</p>
        </div>

        <GlassCard className="space-y-4 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400">
              <KeyRound className="h-5 w-5" />
            </div>
            <div className="space-y-1 text-sm text-white/60">
              <p>
                Maak een gratis app aan in het{' '}
                <a
                  href="https://developer.spotify.com/dashboard"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-brand-400 underline underline-offset-2"
                >
                  Spotify Developer Dashboard <ExternalLink className="h-3 w-3" />
                </a>{' '}
                en plak hieronder de <strong className="text-white/80">Client ID</strong>.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Spotify Client ID"
              spellCheck={false}
              autoCapitalize="off"
              className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-sm text-white placeholder:text-white/30 focus:outline-none"
            />
            <Button type="submit" size="md" className="w-full" icon={saved ? <Check className="h-4 w-4" /> : undefined}>
              {saved ? 'Opgeslagen' : 'Opslaan'}
            </Button>
          </form>
        </GlassCard>

        <GlassCard className="space-y-2 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-400">Redirect URI</p>
          <p className="text-sm text-white/60">
            Voeg deze exacte URI toe bij <strong className="text-white/80">Redirect URIs</strong> in je Spotify-app-instellingen:
          </p>
          <code className="block break-all rounded-xl bg-black/40 px-3 py-2 text-xs text-brand-400">{REDIRECT_URI}</code>
        </GlassCard>

        {auth.isAuthenticated && (
          <Button variant="ghost" size="md" onClick={auth.logout}>
            Spotify loskoppelen
          </Button>
        )}
      </div>
    </AppShell>
  )
}
