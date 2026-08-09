import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { GameImage } from './GameImage'
import type { Game, SwipeDirection } from '../types/game'

interface Props {
  game: Game
  cover?: string
  priority?: boolean
  leaving: SwipeDirection | null
  onSwipe: (direction: SwipeDirection) => void
  onSwipeDone: (direction: SwipeDirection) => void
  onOpen: () => void
}

const threshold = 105

function isNewRelease(date: string) {
  if (!date) return false
  const parts = date.slice(0, 10).split('-').map(Number)
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return false
  const released = new Date(parts[0], parts[1] - 1, parts[2])
  const ageDays = (Date.now() - released.getTime()) / (1000 * 60 * 60 * 24)
  return ageDays >= 0 && ageDays <= 90
}

export function SwipeCard({ game, cover, priority = false, leaving, onSwipe, onSwipeDone, onOpen }: Props) {
  const [feedback, setFeedback] = useState<SwipeDirection | null>(null)
  const moved = useRef(false)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useTransform(x, [-260, 0, 260], [-18, 0, 18])

  useEffect(() => {
    if (!leaving) return
    const width = window.innerWidth
    const height = window.innerHeight
    const targets = {
      like: { x: width * 1.15, y: y.get(), rotate: 26 },
      skip: { x: -width * 1.15, y: y.get(), rotate: -26 },
      super: { x: 0, y: -height * 1.05, rotate: 0 },
    }[leaving]
    const opts = { duration: 0.34, ease: [0.32, 0, 0.67, 0] as [number, number, number, number] }
    const controls = [animate(x, targets.x, opts), animate(y, targets.y, opts), animate(rotate, targets.rotate, opts)]
    Promise.all(controls).then(() => onSwipeDone(leaving))
    return () => controls.forEach((control) => control.stop())
  }, [leaving, x, y, rotate, onSwipeDone])

  function follow(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    moved.current ||= Math.abs(info.offset.x) > 5 || Math.abs(info.offset.y) > 5
    if (info.offset.x > 40) setFeedback('like')
    else if (info.offset.x < -40) setFeedback('skip')
    else if (info.offset.y < -40) setFeedback('super')
    else setFeedback(null)
  }

  function settle(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    const dx = info.offset.x
    const dy = info.offset.y
    if (dx > threshold) onSwipe('like')
    else if (dx < -threshold) onSwipe('skip')
    else if (dy < -threshold) onSwipe('super')
    else {
      setFeedback(null)
      animate(x, 0, { type: 'spring', stiffness: 280, damping: 24 })
      animate(y, 0, { type: 'spring', stiffness: 280, damping: 24 })
      animate(rotate, 0, { type: 'spring', stiffness: 280, damping: 24 })
    }
  }

  const release = () => window.setTimeout(() => { moved.current = false }, 0)
  const stamp = (direction: SwipeDirection) => feedback === direction || leaving === direction ? 'shown' : ''

  return (
    <motion.article
      className="swipe-card"
      drag={!leaving}
      dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
      dragElastic={0.9}
      dragSnapToOrigin={false}
      style={{ x, y, rotate, pointerEvents: leaving ? 'none' : 'auto' }}
      whileTap={{ cursor: 'grabbing' }}
      onDrag={follow}
      onDragEnd={settle}
      onPointerUp={release}
      onClick={() => { if (!moved.current && !leaving) onOpen() }}
      aria-label={`Open details for ${game.title}`}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => { if (event.key === 'Enter') onOpen() }}
    >
      <GameImage src={cover ?? game.thumbnail} alt={`${game.title} cover`} className="cover" priority={priority} />
      <div className="card-scanlines" />
      <div className="card-overlay" />
      <div className={`swipe-stamp skip ${stamp('skip')}`}>NOPE</div>
      <div className={`swipe-stamp like ${stamp('like')}`}>PLAY</div>
      <div className={`swipe-stamp super ${stamp('super')}`}>MUST<br />PLAY</div>
      <div className="card-topline"><span>{isNewRelease(game.releaseDate) ? <span className="new-pill">NEW</span> : null}PC / {game.genre}</span><span className="price-pill">FREE</span></div>
      <div className="card-copy">
        <p className="eyebrow">A fresh quest awaits</p>
        <h2>{game.title}</h2>
        <p className="game-description">{game.shortDescription}</p>
        <div className="card-meta"><span>{new Date(game.releaseDate).getFullYear() || 'TBA'}</span><span>Tap for the full intel <b>↗</b></span></div>
      </div>
    </motion.article>
  )
}
