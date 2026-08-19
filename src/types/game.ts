export type GameMode = 'quiz' | 'timeline'

export interface Player {
  id: string
  name: string
  score: number
}

/** A revealed card placed on a player's chronological timeline. */
export interface TimelineCard {
  id: string
  trackId: string
  title: string
  artist: string
  year: number
  albumImageUrl: string | null
}

export interface GameState {
  mode: GameMode | null
  players: Player[]
  activePlayerIndex: number
  /** Timeline mode only: each player's chronologically-ordered cards. */
  timelines: Record<string, TimelineCard[]>
}

export const EMPTY_GAME_STATE: GameState = {
  mode: null,
  players: [],
  activePlayerIndex: 0,
  timelines: {},
}
