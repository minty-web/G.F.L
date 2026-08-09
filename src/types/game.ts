export type SwipeDirection = 'skip' | 'like' | 'super'

export interface Game {
  id: number
  title: string
  thumbnail: string
  genre: string
  platform: string
  releaseDate: string
  shortDescription: string
  description?: string
  screenshots?: string[]
  gameUrl?: string
  profileUrl?: string
}

export interface Preferences {
  genres: string[]
  yearFrom: number
  yearTo: number
}

export interface SwipeRecord {
  game: Game
  direction: SwipeDirection
  at: number
}

export interface AppState {
  preferences: Preferences
  onboarded: boolean
  swipes: SwipeRecord[]
  undo: SwipeRecord | null
}

export const DEFAULT_PREFERENCES: Preferences = {
  genres: [],
  yearFrom: 2010,
  yearTo: new Date().getFullYear(),
}
