import React from 'react'
import { useReality } from '../context/RealityContext'

export default function Toolbar({ undo, redo, canUndo, canRedo, onSaveSnapshot, snapshotsCount }) {
  const { mode, setMode, modes, autoRandom, toggleAutoRandom, current } = useReality()

  return (
    <header className="pr-toolbar">
      <div className="brand">
        <div className="logo">PR</div>
        <div>
          <div className="title">Parallel Reality Task Manager</div>
          <div className="subtitle">Three-version tasks · unpredictable realities · snapshots</div>
        </div>
      </div>

      <div className="controls">
        <div className="mode-switch">
          {Object.keys(modes).map(k => (
            <button
              key={k}
              className={`mode-btn ${mode === k ? 'active' : ''}`}
              onClick={() => setMode(k)}
              title={modes[k].description}
            >
              {modes[k].label}
            </button>
          ))}
          <button className="auto-btn" onClick={toggleAutoRandom} title="Auto-randomize reality">
            {autoRandom ? 'Auto: ON' : 'Auto: OFF'}
          </button>
        </div>

        <div className="ops">
          <button onClick={undo} disabled={!canUndo}>Undo</button>
          <button onClick={redo} disabled={!canRedo}>Redo</button>
          <button onClick={onSaveSnapshot}>Save Snapshot</button>
          <div className="mode-badge" style={{ borderColor: 'var(--accent)' }}>{current.label}</div>
        </div>
      </div>
    </header>
  )
}
