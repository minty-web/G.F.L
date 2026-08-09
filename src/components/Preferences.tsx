import { useMemo, useState } from 'react'
import type { Preferences as PreferencesType } from '../types/game'

interface Props { value: PreferencesType; genres: string[]; onSave: (value: PreferencesType) => void }

export function Preferences({ value, genres, onSave }: Props) {
  const [draft, setDraft] = useState(value)
  const years = useMemo(() => Array.from({ length: 18 }, (_, i) => new Date().getFullYear() - i), [])
  const toggle = (genre: string) => setDraft((old) => ({ ...old, genres: old.genres.includes(genre) ? old.genres.filter((item) => item !== genre) : [...old.genres, genre] }))
  return <section className="preferences screen-enter">
    <div className="section-kicker">Loadout</div><h2>Curate your<br /><em>next obsession.</em></h2>
    <p className="section-intro">A few signals help us surface the good stuff. You can switch this up any time.</p>
    <div className="filter-block"><div className="filter-heading"><span>Choose your genres</span><small>{draft.genres.length ? `${draft.genres.length} selected` : 'all genres'}</small></div>
      <div className="genre-grid">{genres.map((genre) => <button className={`genre-chip ${draft.genres.includes(genre) ? 'selected' : ''}`} key={genre} onClick={() => toggle(genre)}>{genre}</button>)}</div>
    </div>
    <div className="filter-block">
      <div className="filter-heading"><span>Release window</span><small>PC only</small></div>
      <div className="year-row"><label>From<select value={draft.yearFrom} onChange={(event) => setDraft({ ...draft, yearFrom: Number(event.target.value) })}>{years.map((year) => <option key={year}>{year}</option>)}</select></label><span className="range-dash">→</span><label>To<select value={draft.yearTo} onChange={(event) => setDraft({ ...draft, yearTo: Number(event.target.value) })}>{years.map((year) => <option key={year}>{year}</option>)}</select></label></div>
    </div>
    <div className="data-notice"><span>✦</span><p><b>Free-to-play only.</b> This no-key catalog has no price tiers or critic ratings, so we keep those signals honest instead of making them up.</p></div>
    <button className="primary-cta" onClick={() => onSave({ ...draft, yearFrom: Math.min(draft.yearFrom, draft.yearTo), yearTo: Math.max(draft.yearFrom, draft.yearTo) })}>Start the swipe <span>→</span></button>
  </section>
}
