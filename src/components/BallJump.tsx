const css = `
.ball-jump-stage {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  height: 220px;
  padding-bottom: 24px;
}

.ball-jump-scene {
  position: relative;
  width: 120px;
  height: 160px;
}

.ball-jump-ball {
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 56px;
  height: 56px;
  margin-left: -28px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #ff6a9c, #c2154e 70%);
  animation: ball-jump 0.9s cubic-bezier(0.28, 0, 0.6, 1) infinite alternate;
  transform-origin: center bottom;
}

.ball-jump-shadow {
  position: absolute;
  bottom: -6px;
  left: 50%;
  width: 56px;
  height: 12px;
  margin-left: -28px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.35);
  filter: blur(3px);
  animation: ball-shadow 0.9s cubic-bezier(0.28, 0, 0.6, 1) infinite alternate;
}

@keyframes ball-jump {
  0%   { transform: translateY(0) scale(1.15, 0.85); }
  15%  { transform: translateY(0) scale(0.95, 1.05); }
  100% { transform: translateY(-110px) scale(1, 1); }
}

@keyframes ball-shadow {
  0%   { transform: scale(1); opacity: 0.45; }
  100% { transform: scale(0.5); opacity: 0.15; }
}
`

export function BallJump() {
  return (
    <div className="ball-jump-stage" aria-hidden="true">
      <style>{css}</style>
      <div className="ball-jump-scene">
        <div className="ball-jump-shadow"></div>
        <div className="ball-jump-ball"></div>
      </div>
    </div>
  )
}
