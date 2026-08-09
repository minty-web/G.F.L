import { AnimatePresence, motion } from 'framer-motion'
import { GameImage } from './GameImage'
import type { Game } from '../types/game'

interface Props { game: Game | null; loading: boolean; onClose: () => void }

export function GameDetail({ game, loading, onClose }: Props) {
  return <AnimatePresence>{game ? <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
    <motion.article className="detail-sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 280 }} onClick={(event) => event.stopPropagation()}>
      <div className="sheet-handle" /><button className="close-button" onClick={onClose} aria-label="Close details">×</button>
      <GameImage src={game.screenshots?.[0] ?? game.thumbnail} alt={`${game.title} hero`} className="detail-hero" /><div className="detail-body"><div className="detail-label">PC GAME · FREE</div><h2>{game.title}</h2><div className="detail-tags"><span>{game.genre}</span><span>{game.releaseDate || 'Release date TBA'}</span></div>
      {loading ? <p className="loading-copy">Loading the good bits…</p> : <><p className="detail-description">{game.description || game.shortDescription}</p>
      {game.screenshots?.length ? <div className="screenshot-row">{game.screenshots.map((shot) => <GameImage src={shot} alt={`${game.title} gameplay`} key={shot} loading="lazy" />)}</div> : null}
      <div className="detail-links">{game.gameUrl ? <a href={game.gameUrl} target="_blank" rel="noreferrer">Play / store page <span>↗</span></a> : null}{game.profileUrl ? <a href={game.profileUrl} target="_blank" rel="noreferrer" className="secondary-link">Catalog profile <span>↗</span></a> : null}</div></>}
      </div>
    </motion.article>
  </motion.div> : null}</AnimatePresence>
}
