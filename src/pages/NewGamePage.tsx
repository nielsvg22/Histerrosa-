import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock, ListMusic } from 'lucide-react'
import { AppShell } from '../components/AppShell'
import { PlayerManagerForm } from '../components/PlayerManagerForm'
import { Button } from '../components/ui/Button'
import { useGame } from '../context/GameContext'
import type { GameMode } from '../types/game'

export function NewGamePage() {
  const navigate = useNavigate()
  const game = useGame()

  function handleStart(mode: GameMode) {
    game.startGame(mode)
    navigate('/')
  }

  return (
    <AppShell
      headerRight={
        <button onClick={() => navigate('/')} className="text-white/50 hover:text-white" aria-label="Terug">
          <ArrowLeft className="h-5 w-5" />
        </button>
      }
    >
      <div className="flex flex-1 flex-col gap-8 py-6 safe-bottom">
        <div>
          <h1 className="text-xl font-bold text-white">Nieuw spel</h1>
          <p className="text-sm text-white/50">Voeg spelers toe en kies een spelmodus</p>
        </div>

        <PlayerManagerForm players={game.state.players} onAdd={game.addPlayer} onRemove={game.removePlayer} />

        <div className="space-y-3">
          <Button
            size="lg"
            className="w-full"
            icon={<ListMusic className="h-5 w-5" />}
            disabled={game.state.players.length === 0}
            onClick={() => handleStart('quiz')}
          >
            Start Quiz
          </Button>
          <Button
            size="lg"
            variant="secondary"
            className="w-full"
            icon={<Clock className="h-5 w-5" />}
            disabled={game.state.players.length === 0}
            onClick={() => handleStart('timeline')}
          >
            Start Tijdlijn
          </Button>
        </div>

        <p className="text-center text-xs text-white/30">
          Quiz: raad per beurt goed of fout. Tijdlijn: plaats elk nummer chronologisch op je eigen tijdlijn.
        </p>
      </div>
    </AppShell>
  )
}
