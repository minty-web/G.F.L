import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ActionButtons } from './components/ActionButtons'
import { BallJump } from './components/BallJump'
import { GameDetail } from './components/GameDetail'
import { GameImage } from './components/GameImage'
import { Library } from './components/Library'
import { Logo } from './components/Logo'
import { MatchMoment } from './components/MatchMoment'
import { Preferences } from './components/Preferences'
import { SwipeCard } from './components/SwipeCard'
import { gameProvider } from './lib/freeToGame'
import { partitionSwipes, readState, recordSwipe, restoreGame, savePreferences, undoLatest } from './lib/storage'
import type { AppState, Game, SwipeDirection, SwipeRecord } from './types/game'

type Tab = 'discover' | 'wishlist' | 'skipped' | 'preferences'
const INITIAL_DECK = 10
const TOP_UP = 7

function shuffle<T>(items: T[]) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
function yearOf(game: Game) { const year = Number(game.releaseDate?.match(/\d{4}/)?.[0]); return Number.isFinite(year) ? year : 0 }
function likedGenres(state: AppState) { return new Set(state.swipes.filter((r) => r.direction !== 'skip').map((r) => r.game.genre.toLowerCase()).filter(Boolean)) }
function genreAffinity(state: AppState) {
  const affinity: Record<string, number> = {}
  for (const record of state.swipes) {
    if (record.direction === 'skip' || !record.game.genre) continue
    affinity[record.game.genre] = (affinity[record.game.genre] ?? 0) + (record.direction === 'super' ? 2 : 1)
  }
  return affinity
}
function matches(game: Game, state: AppState) {
  const year = yearOf(game)
  if (year && (year < state.preferences.yearFrom || year > state.preferences.yearTo)) return false
  if (!state.preferences.genres.length) return true
  const genre = game.genre.toLowerCase()
  if (state.preferences.genres.some((picked) => genre.includes(picked.toLowerCase()))) return true
  return likedGenres(state).has(genre)
}
function score(game: Game, state: AppState) { return state.preferences.genres.length && state.preferences.genres.some((genre) => game.genre.toLowerCase().includes(genre.toLowerCase())) ? 100 : 0 }

function App() {
  const [state, setState] = useState<AppState>(() => readState())
  const [tab, setTab] = useState<Tab>(() => readState().onboarded ? 'discover' : 'preferences')
  const [catalog, setCatalog] = useState<Game[]>([])
  const [deck, setDeck] = useState<Game[]>([])
  const [pool, setPool] = useState<Game[]>([])
  const [covers, setCovers] = useState<Record<number, string>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [offline, setOffline] = useState(false)
  const [detail, setDetail] = useState<Game | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [match, setMatch] = useState<Game | null>(null)
  const [leaving, setLeaving] = useState<SwipeDirection | null>(null)
  const deckRef = useRef<Game[]>(deck)
  deckRef.current = deck
  const poolRef = useRef<Game[]>(pool)
  poolRef.current = pool
  const leavingRef = useRef<SwipeDirection | null>(null)

  const orderByAffinity = useCallback((games: Game[], currentState: AppState) => {
    const affinity = genreAffinity(currentState)
    return shuffle(games).sort((a, b) => (affinity[b.genre] ?? 0) - (affinity[a.genre] ?? 0))
  }, [])

  const refill = useCallback((games: Game[], currentState: AppState) => {
    const seen = new Set(currentState.swipes.map((record) => record.game.id))
    const eligible = orderByAffinity(games.filter((game) => !seen.has(game.id) && matches(game, currentState)), currentState)
    const next = eligible.slice(0, INITIAL_DECK)
    deckRef.current = next
    setDeck(next)
    setPool(eligible.slice(INITIAL_DECK))
  }, [orderByAffinity])

  const loadCatalog = useCallback(async () => {
    setLoading(true); setError(null); setOffline(false)
    try { const { games, offline } = await gameProvider.listPcGames(); setCatalog(games); setOffline(offline); refill(games, readState()) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not reach the catalog.') }
    finally { setLoading(false) }
  }, [refill])

  useEffect(() => { void loadCatalog() }, [loadCatalog])
  useEffect(() => {
    if (deckRef.current.length <= 3 && pool.length) {
      const next = [...deckRef.current, ...pool.slice(0, TOP_UP)]
      deckRef.current = next
      setDeck(next)
      setPool((current) => current.slice(TOP_UP))
    }
  }, [deck.length, pool])

  const { wishlist, skipped } = useMemo(() => partitionSwipes(state.swipes), [state.swipes])
  const current = deck[0]
  const cover = current ? (covers[current.id] ?? current.screenshots?.[0] ?? current.thumbnail) : undefined
  const learned = state.swipes.some((r) => r.direction !== 'skip')

  // ponytail: one detail fetch per top card for the bigger screenshot cover; swap for an image CDN with real srcSets when the API offers one
  useEffect(() => {
    if (!current) return
    let alive = true
    gameProvider.getGame(current.id)
      .then((full) => { const shot = full.screenshots?.[0]; if (alive && shot) setCovers((prev) => (prev[current.id] ? prev : { ...prev, [current.id]: shot })) })
      .catch(() => { /* thumbnail stays; detail was optional */ })
    return () => { alive = false }
  }, [current?.id])

  const requestSwipe = useCallback((direction: SwipeDirection) => {
    if (leavingRef.current || !deckRef.current[0]) return
    leavingRef.current = direction
    setLeaving(direction)
  }, [])

  const finishSwipe = useCallback((direction: SwipeDirection) => {
    if (leavingRef.current !== direction) return
    leavingRef.current = null
    setLeaving(null)
    const top = deckRef.current[0]
    if (!top) return
    const record = recordSwipe(top, direction)
    const nextState = readState()
    setState(nextState)
    const next = deckRef.current.slice(1)
    if (direction !== 'skip') {
      // learn: re-rank everything left so liked-genre games come up next
      const ordered = orderByAffinity([...next, ...poolRef.current], nextState)
      const head = ordered.slice(0, next.length)
      deckRef.current = head
      setDeck(head)
      setPool(ordered.slice(next.length))
    } else {
      deckRef.current = next
      setDeck(next)
    }
    if (direction === 'super' || (direction === 'like' && score(top, nextState) >= 75)) setMatch(record.game)
  }, [orderByAffinity])

  useEffect(() => { leavingRef.current = null; setLeaving(null) }, [tab])

  const undo = useCallback(() => {
    if (leavingRef.current) return
    const record = undoLatest()
    if (!record) return
    setState(readState())
    const next = [record.game, ...deckRef.current.filter((game) => game.id !== record.game.id)]
    deckRef.current = next
    setDeck(next)
  }, [])

  const savePrefs = (preferences: AppState['preferences']) => {
    savePreferences(preferences); const next = readState(); setState(next); refill(catalog, next); setTab('discover')
  }

  const restore = (record: SwipeRecord) => {
    restoreGame(record.game); setState(readState())
    const next = [record.game, ...deckRef.current.filter((game) => game.id !== record.game.id)]
    deckRef.current = next
    setDeck(next)
    setTab('discover')
  }

  const openDetail = async (game: Game) => {
    setDetail(game); setDetailLoading(true)
    try { setDetail(await gameProvider.getGame(game.id)) } catch { /* The compact card details remain useful offline. */ } finally { setDetailLoading(false) }
  }

  useEffect(() => {
    const keyHandler = (event: KeyboardEvent) => {
      if (tab !== 'discover' || detail || match || event.metaKey || event.ctrlKey) return
      if (event.key === 'ArrowLeft') requestSwipe('skip')
      if (event.key === 'ArrowRight') requestSwipe('like')
      if (event.key === 'ArrowUp') { event.preventDefault(); requestSwipe('super') }
      if (event.key.toLowerCase() === 'z') undo()
    }
    window.addEventListener('keydown', keyHandler); return () => window.removeEventListener('keydown', keyHandler)
  }, [tab, detail, match, requestSwipe, undo])

  const genres = useMemo(() => Array.from(new Set(catalog.map((game) => game.genre).filter(Boolean))).sort().slice(0, 18), [catalog])

  return <div className="app-shell">
    <header className="topbar"><button className="brand" onClick={() => setTab('discover')} aria-label="GameForLove home"><Logo className="brand-mark" /><span className="brand-copy"><span className="brand-word">G.F.</span><span className="brand-tag">GameForLove</span></span></button><div className={`topbar-status${offline ? ' offline' : ''}`}><i></i><span>{offline ? 'Offline deck' : 'PC games, love curated'}</span></div></header>
    <main>
      {tab === 'discover' && <section className="discover screen-enter"><div className="discover-head"><div><p className="section-kicker">{learned ? 'Curated for you · daily drop' : 'The love lounge · daily drop'}</p><h1>Find games you'll <em>fall for.</em></h1></div><div className="discover-actions">{wishlist.length ? <button className="match-count" onClick={() => setTab('wishlist')} aria-label={`${wishlist.length} matches in your orbit`}>♥ <b>{wishlist.length}</b></button> : null}<button className="tune-button" onClick={() => setTab('preferences')} aria-label="Tune preferences">☷</button></div></div>
        {loading ? <div className="deck-status"><BallJump /><h2>Shuffling the vault…</h2><p>Pulling PC games into your deck.</p></div> : error ? <div className="deck-status error-state"><span>!</span><h2>Signal lost.</h2><p>{error}</p><button onClick={() => void loadCatalog()}>Try again</button></div> : current ? <><div className="deck"><div className="stack-card stack-back">{deck[2]?.thumbnail ? <GameImage src={deck[2].thumbnail} alt="" loading="lazy" /> : null}</div><div className="stack-card stack-middle">{deck[1]?.thumbnail ? <GameImage src={deck[1].thumbnail} alt="" loading="lazy" /> : null}</div><SwipeCard key={current.id} game={current} cover={cover} priority leaving={leaving} onSwipe={requestSwipe} onSwipeDone={finishSwipe} onOpen={() => void openDetail(current)} /></div><ActionButtons onAction={requestSwipe} onUndo={undo} canUndo={Boolean(state.undo)} /></> : <div className="deck-status complete-state"><span>✦</span><h2>Deck complete.</h2><p>You've seen every game that fits this loadout.</p><button onClick={() => setTab('preferences')}>Retune your filters</button>{skipped.length ? <button className="soft-button" onClick={() => setTab('skipped')}>Restore a skipped game</button> : null}</div>}
        <p className="swipe-hint">Swipe or use <kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd> · <kbd>Z</kbd> to undo</p>
      </section>}
      {tab === 'preferences' && <Preferences value={state.preferences} genres={genres.length ? genres : ['MMORPG', 'Shooter', 'Fighting', 'Strategy', 'Racing', 'Sports', 'Card Game']} onSave={savePrefs} />}
      {tab === 'wishlist' && <Library title="Wishlist" subtitle="The games that earned a place in your heart." records={wishlist} onOpen={(record) => void openDetail(record.game)} />}
      {tab === 'skipped' && <Library title="Skipped" subtitle="Not today doesn't have to mean never." records={skipped} skipped onOpen={(record) => void openDetail(record.game)} onRestore={restore} />}
    </main>
    <nav className="bottom-nav" aria-label="Primary navigation">{([['discover', '⌁', 'Discover'], ['wishlist', '♥', 'Wishlist'], ['skipped', '↶', 'Skipped'], ['preferences', '⚙', 'Tune']] as const).map(([id, icon, label]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}><span>{icon}</span>{label}{id === 'wishlist' && wishlist.length ? <b>{wishlist.length}</b> : null}</button>)}</nav>
    <GameDetail game={detail} loading={detailLoading} onClose={() => setDetail(null)} /><MatchMoment game={match} onDismiss={() => setMatch(null)} />
  </div>
}

export default App
