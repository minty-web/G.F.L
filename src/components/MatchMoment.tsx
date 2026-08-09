import { AnimatePresence, motion } from 'framer-motion'
import { GameImage } from './GameImage'
import type { Game } from '../types/game'

export function MatchMoment({ game, onDismiss }: { game: Game | null; onDismiss: () => void }) {
  return <AnimatePresence>{game ? <motion.div className="match-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onDismiss}>
    <div className="confetti" aria-hidden="true">✦ ✺ ✧ ★ ✦ ✺ ✧ ★ ✦</div><motion.div className="match-card" initial={{ scale: 0.6, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 18 }}><p>The heart knows</p><h2>It’s a<br /><em>match!</em></h2><GameImage src={game.thumbnail} alt="" /><strong>{game.title}</strong><span>Added to your wishlist</span><button onClick={onDismiss}>Keep exploring</button></motion.div>
  </motion.div> : null}</AnimatePresence>
}
