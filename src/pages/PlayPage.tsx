import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Eye, RotateCcw, WifiOff } from 'lucide-react'
import { AppShell } from '../components/AppShell'
import { VinylDisc } from '../components/VinylDisc'
import { Waveform } from '../components/Waveform'
import { PlaybackControls } from '../components/PlaybackControls'
import { RevealCard } from '../components/RevealCard'
import { ScoreBar } from '../components/ScoreBar'
import { TimelinePlacement } from '../components/TimelinePlacement'
import { ErrorState } from '../components/ErrorState'
import { Button } from '../components/ui/Button'
import { usePlayback } from '../hooks/usePlayback'
import { useGame } from '../context/GameContext'
import { friendlyMessage } from '../utils/errorMessages'
import { releaseYearOf } from '../types/spotify'
import type { TimelineCard } from '../types/game'

interface LocationState {
  trackId?: string
}

export function PlayPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const trackId = (location.state as LocationState | null)?.trackId ?? null
  const game = useGame()
  const playback = usePlayback(trackId)

  const [revealed, setRevealed] = useState(false)
  const [answered, setAnswered] = useState(false)
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null)

  useEffect(() => {
    if (!trackId) navigate('/scan', { replace: true })
  }, [trackId, navigate])

  if (!trackId) return null

  const canControlPlayback = playback.mode === 'full' || playback.mode === 'preview'
  const activeTimeline = game.activePlayer ? (game.state.timelines[game.activePlayer.id] ?? []) : []

  function handleQuizAnswer(correct: boolean) {
    game.recordQuizAnswer(correct)
    setLastCorrect(correct)
    setAnswered(true)
  }

  function handleTimelinePlace(insertIndex: number) {
    if (!playback.track || !game.activePlayer) return
    const card: TimelineCard = {
      id: crypto.randomUUID(),
      trackId: playback.track.id,
      title: playback.track.name,
      artist: playback.track.artists.map((a) => a.name).join(', '),
      year: releaseYearOf(playback.track),
      albumImageUrl: playback.track.album.images[0]?.url ?? null,
    }
    const correct = game.placeOnTimeline(game.activePlayer.id, card, insertIndex)
    setLastCorrect(correct)
    setAnswered(true)
    game.advancePlayer()
  }

  function handleNextCard() {
    navigate('/scan', { replace: true })
  }

  // No track metadata at all — nothing to reveal, nothing to do but go back.
  if (!playback.track && playback.status === 'error' && playback.error) {
    return (
      <AppShell>
        <div className="flex flex-1 flex-col items-center justify-center gap-6 safe-bottom">
          <ErrorState
            icon={<AlertTriangle className="h-7 w-7" />}
            title="Kan dit nummer niet laden"
            message={friendlyMessage(playback.error)}
            action={
              <Button size="md" onClick={() => navigate('/scan', { replace: true })}>
                Terug naar scanner
              </Button>
            }
          />
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="flex flex-1 flex-col items-center gap-6 py-4 safe-bottom">
        <ScoreBar activePlayer={game.isActive ? game.activePlayer : null} />

        {!revealed && (
          <div className="flex w-full flex-1 flex-col items-center justify-center gap-8">
            <VinylDisc spinning={playback.status === 'playing'} />
            <div className="text-center">
              <p className="text-lg font-bold text-white">Welk nummer hoor je?</p>
              {playback.status === 'loading' && <p className="mt-1 text-sm text-white/40">Nummer laden…</p>}
            </div>

            <Waveform active={playback.status === 'playing'} />

            {canControlPlayback && (
              <div className="w-full max-w-xs">
                <PlaybackControls
                  status={playback.status === 'error' ? 'paused' : playback.status}
                  positionMs={playback.positionMs}
                  durationMs={playback.durationMs}
                  controls={playback.controls}
                />
              </div>
            )}

            {playback.error && playback.track && (
              <div className="flex w-full max-w-xs items-start gap-2 rounded-2xl border border-warn-500/30 bg-warn-500/10 px-4 py-2.5 text-sm text-warn-500">
                {playback.error.kind === 'offline' ? <WifiOff className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />}
                <div className="flex-1 space-y-1">
                  <span>{friendlyMessage(playback.error)}</span>
                  {canControlPlayback && (
                    <button onClick={playback.controls.retry} className="block font-semibold underline underline-offset-2">
                      Probeer opnieuw
                    </button>
                  )}
                </div>
              </div>
            )}

            <Button
              size="lg"
              variant="secondary"
              className="w-full max-w-xs"
              icon={<Eye className="h-5 w-5" />}
              disabled={!playback.track}
              onClick={() => setRevealed(true)}
            >
              Antwoord onthullen
            </Button>
          </div>
        )}

        {revealed && playback.track && (
          <div className="flex w-full flex-1 flex-col items-center justify-center gap-6">
            <RevealCard track={playback.track} />

            {game.state.mode === 'quiz' && !answered && game.activePlayer && (
              <div className="flex w-full max-w-xs gap-3">
                <Button variant="danger" size="md" className="flex-1" onClick={() => handleQuizAnswer(false)}>
                  Fout
                </Button>
                <Button variant="primary" size="md" className="flex-1" onClick={() => handleQuizAnswer(true)}>
                  Goed geraden
                </Button>
              </div>
            )}

            {game.state.mode === 'timeline' && !answered && game.activePlayer && (
              <div className="w-full max-w-xs">
                <TimelinePlacement timeline={activeTimeline} onPlace={handleTimelinePlace} />
              </div>
            )}

            {(game.state.mode === null || answered) && (
              <div className="w-full max-w-xs space-y-3">
                {answered && lastCorrect !== null && (
                  <p
                    className={`animate-pop-in text-center text-lg font-bold ${lastCorrect ? 'text-brand-400' : 'text-danger-500'}`}
                  >
                    {lastCorrect ? 'Goed geraden! 🎉' : 'Helaas, fout geplaatst.'}
                  </p>
                )}
                <Button size="lg" className="w-full" icon={<ArrowRight className="h-5 w-5" />} onClick={handleNextCard}>
                  Volgende kaart
                </Button>
                {canControlPlayback && (
                  <Button
                    variant="ghost"
                    size="md"
                    className="w-full"
                    icon={<RotateCcw className="h-4 w-4" />}
                    onClick={playback.controls.restart}
                  >
                    Nogmaals afspelen
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  )
}
