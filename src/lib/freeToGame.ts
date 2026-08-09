import type { Game } from '../types/game'
import { PAID_GAMES } from './paidGames'

const API = 'https://www.freetogame.com/api'
const CACHE_KEY = 'gameswipe-catalog-v1'

interface SourceGame {
  id: number; title: string; thumbnail: string; genre: string; platform: string; release_date: string
  short_description: string; description?: string; screenshots?: { image: string }[]; game_url?: string; freetogame_profile_url?: string
}

function normalize(source: SourceGame): Game {
  return {
    id: source.id, title: source.title, thumbnail: source.thumbnail, genre: source.genre,
    platform: source.platform, releaseDate: source.release_date, shortDescription: source.short_description,
    description: source.description, screenshots: source.screenshots?.map((shot) => shot.image),
    gameUrl: source.game_url, profileUrl: source.freetogame_profile_url,
  }
}

function readCache(): Game[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Game[]
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

function writeCache(games: Game[]) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(games)) } catch { /* Storage full; non-fatal. */ }
}

export const gameProvider = {
  async listPcGames(): Promise<{ games: Game[]; offline: boolean }> {
    try {
      const response = await fetch(`${API}/games?platform=pc`)
      if (!response.ok) throw new Error('The game catalog is taking a breather. Please retry.')
      const games = (await response.json() as SourceGame[]).map(normalize)
      writeCache(games)
      return { games: [...games, ...PAID_GAMES], offline: false }
    } catch (cause) {
      const cached = readCache()
      if (cached) return { games: [...cached, ...PAID_GAMES], offline: true }
      throw cause instanceof Error ? cause : new Error('Could not reach the catalog.')
    }
  },
  async getGame(id: number): Promise<Game> {
    const paid = PAID_GAMES.find((game) => game.id === id)
    if (paid) return paid
    const response = await fetch(`${API}/game?id=${id}`)
    if (!response.ok) throw new Error('Could not load the game details.')
    return normalize(await response.json() as SourceGame)
  },
}
