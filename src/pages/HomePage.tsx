import { useNavigate } from 'react-router-dom'
import { AlertTriangle, QrCode, Sparkles, Music2, Settings, X } from 'lucide-react'
import { AppShell } from '../components/AppShell'
import { Logo } from '../components/Logo'
import { Button } from '../components/ui/Button'
import { GlassCard } from '../components/ui/GlassCard'
import { useSpotifyAuth } from '../context/SpotifyAuthContext'
import { useGame } from '../context/GameContext'
import { friendlyMessage } from '../utils/errorMessages'

export function HomePage() {
  const navigate = useNavigate()
  const auth = useSpotifyAuth()
  const game = useGame()

  function handleConnect() {
    if (auth.hasClientId) {
      auth.login()
    } else {
      navigate('/instellingen')
    }
  }

  return (
    <AppShell showHeader={false}>
      <button
        onClick={() => navigate('/instellingen')}
        aria-label="Instellingen"
        className="safe-top absolute right-4 top-4 text-white/30 hover:text-white/70"
      >
        <Settings className="h-5 w-5" />
      </button>

      <div className="flex flex-1 flex-col items-center justify-center gap-10 py-10 safe-top safe-bottom">
        <div className="animate-rise-in flex flex-col items-center gap-3 text-center">
          <Logo size="lg" />
          <p className="text-lg font-medium text-white/60">Scan. Luister. Raad.</p>
        </div>

        <div className="animate-rise-in flex w-full max-w-xs flex-col items-center gap-4">
          <Button size="lg" className="w-full" icon={<QrCode className="h-6 w-6" />} onClick={() => navigate('/scan')}>
            Scan kaart
          </Button>

          {auth.isAuthenticated ? (
            <div className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm">
              <span className="flex items-center gap-2 text-white/70">
                <Music2 className="h-4 w-4 text-brand-400" />
                {auth.profile?.display_name ?? 'Verbonden'}
                {auth.isPremium ? ' · Premium' : ' · Gratis'}
              </span>
              <button onClick={auth.logout} className="text-white/30 hover:text-white/60">
                Loskoppelen
              </button>
            </div>
          ) : (
            <Button variant="secondary" size="md" className="w-full" onClick={handleConnect}>
              {auth.hasClientId ? 'Spotify koppelen' : 'Spotify instellen'}
            </Button>
          )}

          {auth.error && (
            <div className="animate-rise-in flex w-full items-start gap-2 rounded-2xl border border-danger-500/30 bg-danger-500/10 px-4 py-3 text-sm text-danger-500">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="flex-1">{friendlyMessage(auth.error)}</span>
              <button onClick={auth.clearError} aria-label="Melding sluiten" className="shrink-0 text-danger-500/60 hover:text-danger-500">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {game.isActive ? (
          <GlassCard className="animate-rise-in w-full max-w-xs space-y-3 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-accent-400" />
              Spel actief — {game.state.mode === 'quiz' ? 'Quiz' : 'Tijdlijn'}
            </p>
            <ul className="space-y-1 text-sm text-white/60">
              {game.state.players.map((p) => (
                <li key={p.id} className="flex justify-between">
                  <span>{p.name}</span>
                  <span className="font-semibold text-white/80">{p.score}</span>
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <Button variant="ghost" size="md" className="flex-1" onClick={game.endGame}>
                Spel beëindigen
              </Button>
              <Button variant="secondary" size="md" className="flex-1" onClick={() => navigate('/new-game')}>
                Spelers beheren
              </Button>
            </div>
          </GlassCard>
        ) : (
          <Button variant="secondary" size="md" onClick={() => navigate('/new-game')}>
            Nieuw spel
          </Button>
        )}
      </div>
    </AppShell>
  )
}
