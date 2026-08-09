import { useMemo, useState } from 'react'
import type { SwipeRecord } from '../types/game'
import { GameImage } from './GameImage'

interface Props { title: string; subtitle: string; records: SwipeRecord[]; skipped?: boolean; onOpen: (record: SwipeRecord) => void; onRestore?: (record: SwipeRecord) => void }

type SortKey = 'recent' | 'priority' | 'az'

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'recent', label: 'Recent' },
  { key: 'priority', label: 'Priority' },
  { key: 'az', label: 'A–Z' },
]

export function Library({ title, subtitle, records, skipped = false, onOpen, onRestore }: Props) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('recent')

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = q
      ? records.filter((record) => record.game.title.toLowerCase().includes(q) || record.game.genre.toLowerCase().includes(q))
      : records
    return [...filtered].sort((a, b) => {
      if (sort === 'az') return a.game.title.localeCompare(b.game.title)
      if (sort === 'priority') return Number(b.direction === 'super') - Number(a.direction === 'super') || b.at - a.at
      return b.at - a.at
    })
  }, [records, query, sort])

  return <section className="library screen-enter"><div className="section-kicker">Your collection</div><h2>{title}</h2><p className="section-intro">{subtitle}</p>
    {records.length ? <>
      <div className="library-toolbar">
        <input className="library-search" type="search" placeholder={`Search ${title.toLowerCase()}…`} value={query} onChange={(event) => setQuery(event.target.value)} aria-label={`Search ${title}`} />
        <div className="library-sort" role="group" aria-label="Sort collection">{SORTS.map(({ key, label }) => <button key={key} className={sort === key ? 'active' : ''} onClick={() => setSort(key)}>{label}</button>)}</div>
      </div>
      {visible.length ? <div className="library-list">{visible.map((record, index) => <article className="library-item" key={record.game.id} style={{ '--i': index } as React.CSSProperties}>
        <button className="library-game" onClick={() => onOpen(record)}><GameImage src={record.game.thumbnail} alt="" loading="lazy" /><span><small>{record.direction === 'super' ? '✦ TOP PRIORITY' : record.game.genre}</small><b>{record.game.title}</b><em>{record.game.releaseDate?.match(/\d{4}/)?.[0] || 'TBA'} · PC</em></span></button>
        {skipped && onRestore ? <button className="restore-button" onClick={() => onRestore(record)} aria-label={`Restore ${record.game.title}`}>↶</button> : <span className="saved-mark">{record.direction === 'super' ? '✦' : '♥'}</span>}
      </article>)}</div> : <div className="empty-library no-matches"><span>∅</span><h3>No matches.</h3><p>Nothing here fits “{query}”. Try a different search.</p></div>}
    </> : <div className="empty-library"><span>{skipped ? '↩' : '♡'}</span><h3>{skipped ? 'Nothing shelved.' : 'Your list is waiting.'}</h3><p>{skipped ? 'Games you pass on will land here. You can always give one another shot.' : 'Swipe right when a title catches your eye.'}</p></div>}
  </section>
}
