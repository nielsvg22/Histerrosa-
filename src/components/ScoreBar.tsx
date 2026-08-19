import { Trophy } from 'lucide-react'
import type { Player } from '../types/game'

export function ScoreBar({ activePlayer }: { activePlayer: Player | null }) {
  if (!activePlayer) return null

  return (
    <div className="animate-rise-in mx-auto flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-1.5 text-sm font-medium text-white/70 backdrop-blur-md">
      <Trophy className="h-3.5 w-3.5 text-brand-400" />
      <span className="text-white">{activePlayer.name}</span>
      <span className="text-white/40">—</span>
      <span>{activePlayer.score} punten</span>
    </div>
  )
}
