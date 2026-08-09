import { DEFAULT_PREFERENCES, type AppState, type Game, type Preferences, type SwipeDirection, type SwipeRecord } from '../types/game'

const KEY = 'gameswipe-state-v1'
const INITIAL: AppState = { preferences: DEFAULT_PREFERENCES, onboarded: false, swipes: [], undo: null }

export function readState(): AppState {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '') as Partial<AppState>
    return { ...INITIAL, ...parsed, preferences: { ...DEFAULT_PREFERENCES, ...parsed.preferences }, swipes: parsed.swipes ?? [] }
  } catch {
    return INITIAL
  }
}

export function writeState(state: AppState) {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export function savePreferences(preferences: Preferences) {
  const state = readState()
  writeState({ ...state, preferences, onboarded: true })
}

export function recordSwipe(game: Game, direction: SwipeDirection): SwipeRecord {
  const state = readState()
  const record = { game, direction, at: Date.now() }
  writeState({ ...state, swipes: [...state.swipes.filter((item) => item.game.id !== game.id), record], undo: record })
  return record
}

export function undoLatest(): SwipeRecord | null {
  const state = readState()
  if (!state.undo) return null
  writeState({ ...state, swipes: state.swipes.filter((record) => record.game.id !== state.undo?.game.id), undo: null })
  return state.undo
}

export function restoreGame(game: Game) {
  const state = readState()
  writeState({ ...state, swipes: state.swipes.filter((record) => record.game.id !== game.id) })
}

export function partitionSwipes(swipes: SwipeRecord[]) {
  return {
    wishlist: swipes.filter((record) => record.direction === 'like' || record.direction === 'super').sort((a, b) => Number(b.direction === 'super') - Number(a.direction === 'super') || b.at - a.at),
    skipped: swipes.filter((record) => record.direction === 'skip').sort((a, b) => b.at - a.at),
  }
}
