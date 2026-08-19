import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { readJSON, writeJSON } from '../utils/storage'
import { EMPTY_GAME_STATE, type GameMode, type GameState, type Player, type TimelineCard } from '../types/game'

const GAME_STATE_KEY = 'game_state'

function randomId(): string {
  return Math.random().toString(36).slice(2, 10)
}

interface GameContextValue {
  state: GameState
  isActive: boolean
  activePlayer: Player | null
  addPlayer: (name: string) => void
  removePlayer: (id: string) => void
  startGame: (mode: GameMode) => void
  endGame: () => void
  recordQuizAnswer: (correct: boolean) => void
  placeOnTimeline: (playerId: string, card: TimelineCard, insertIndex: number) => boolean
  advancePlayer: () => void
}

const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(() => readJSON(GAME_STATE_KEY, EMPTY_GAME_STATE))

  useEffect(() => {
    writeJSON(GAME_STATE_KEY, state)
  }, [state])

  const addPlayer = useCallback((name: string) => {
    const trimmed = name.trim()
    if (!trimmed) return
    setState((prev) => ({
      ...prev,
      players: [...prev.players, { id: randomId(), name: trimmed, score: 0 }],
    }))
  }, [])

  const removePlayer = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.filter((p) => p.id !== id),
    }))
  }, [])

  const startGame = useCallback((mode: GameMode) => {
    setState((prev) => ({
      ...prev,
      mode,
      activePlayerIndex: 0,
      players: prev.players.map((p) => ({ ...p, score: 0 })),
      timelines: Object.fromEntries(prev.players.map((p) => [p.id, []])),
    }))
  }, [])

  const endGame = useCallback(() => {
    setState((prev) => ({ ...prev, mode: null, timelines: {} }))
  }, [])

  const advancePlayer = useCallback(() => {
    setState((prev) => {
      if (prev.players.length === 0) return prev
      return { ...prev, activePlayerIndex: (prev.activePlayerIndex + 1) % prev.players.length }
    })
  }, [])

  const recordQuizAnswer = useCallback((correct: boolean) => {
    setState((prev) => {
      const active = prev.players[prev.activePlayerIndex]
      if (!active) return prev
      const players = prev.players.map((p) => (p.id === active.id && correct ? { ...p, score: p.score + 1 } : p))
      const activePlayerIndex = prev.players.length > 0 ? (prev.activePlayerIndex + 1) % prev.players.length : 0
      return { ...prev, players, activePlayerIndex }
    })
  }, [])

  /** Returns whether the placement was chronologically correct. */
  const placeOnTimeline = useCallback((playerId: string, card: TimelineCard, insertIndex: number): boolean => {
    let wasCorrect = false
    setState((prev) => {
      const timeline = prev.timelines[playerId] ?? []
      const before = timeline[insertIndex - 1]
      const after = timeline[insertIndex]
      wasCorrect = (!before || before.year <= card.year) && (!after || card.year <= after.year)

      const players = prev.players.map((p) => (p.id === playerId && wasCorrect ? { ...p, score: p.score + 1 } : p))

      if (!wasCorrect) {
        return { ...prev, players }
      }

      const nextTimeline = [...timeline]
      nextTimeline.splice(insertIndex, 0, card)
      return {
        ...prev,
        players,
        timelines: { ...prev.timelines, [playerId]: nextTimeline },
      }
    })
    return wasCorrect
  }, [])

  const activePlayer = state.players[state.activePlayerIndex] ?? null

  const value = useMemo<GameContextValue>(
    () => ({
      state,
      isActive: state.mode !== null,
      activePlayer,
      addPlayer,
      removePlayer,
      startGame,
      endGame,
      recordQuizAnswer,
      placeOnTimeline,
      advancePlayer,
    }),
    [state, activePlayer, addPlayer, removePlayer, startGame, endGame, recordQuizAnswer, placeOnTimeline, advancePlayer],
  )

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used within a GameProvider')
  return ctx
}
