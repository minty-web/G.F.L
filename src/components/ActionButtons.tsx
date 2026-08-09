import type { SwipeDirection } from '../types/game'

export function ActionButtons({ onAction, onUndo, canUndo }: { onAction: (action: SwipeDirection) => void; onUndo: () => void; canUndo: boolean }) {
  return <div className="action-row"><button className="action-button undo" onClick={onUndo} disabled={!canUndo} aria-label="Undo last swipe">↶</button><button className="action-button skip" onClick={() => onAction('skip')} aria-label="Skip this game">×</button><button className="action-button super" onClick={() => onAction('super')} aria-label="Super interested">✦</button><button className="action-button like" onClick={() => onAction('like')} aria-label="Add to wishlist">♥</button></div>
}
