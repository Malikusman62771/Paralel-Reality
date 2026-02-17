import React, { useEffect } from 'react'
import './App.css'
import './styles.css'
import { RealityProvider, useReality } from './context/RealityContext'
import useTasksWithHistory from './hooks/useTasksWithHistory'
import Toolbar from './components/Toolbar'
import TaskEditor from './components/TaskEditor'
import TaskList from './components/TaskList'
import SnapshotPanel from './components/SnapshotPanel'

function InnerApp() {
  const reality = useReality()
  const {
    tasks,
    addTask,
    toggleComplete,
    deleteTask,
    reorder,
    applyReality,
    undo,
    redo,
    past,
    future,
    saveSnapshot,
    snapshots,
    loadSnapshot,
    deleteSnapshot
  } = useTasksWithHistory()

  // apply reality effects whenever the reality mode changes (intentional unpredictability)
  useEffect(() => {
    applyReality(reality.mode)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reality.mode])

  return (
    <div
      className="app-root"
      data-mode={reality.mode}
      style={{
        background: reality.current.bg,
        '--accent': '#000',
        transition: 'background 700ms ease'
      }}
    >
      <Toolbar
        undo={undo}
        redo={redo}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        onSaveSnapshot={() => saveSnapshot(null, reality.mode)}
        snapshotsCount={snapshots.length}
      />

      <main className="container">
        <aside className="left-panel">
          <TaskEditor onAdd={addTask} />
          <SnapshotPanel snapshots={snapshots} onLoad={loadSnapshot} onDelete={deleteSnapshot} />
        </aside>

        <section className="board">
          <h2>Tasks — active reality: <span className="mode-inline" style={{ borderColor: 'var(--accent)' }}>{reality.current.label}</span></h2>

          <TaskList
            tasks={tasks}
            onToggle={toggleComplete}
            onDelete={deleteTask}
            onReorder={reorder}
            reality={reality}
          />

          <div className="hint">Tip: switch reality to see the UI, deadlines and task behaviors change dynamically.</div>
        </section>
      </main>

      <footer className="footer">Parallel Reality • versioned snapshots • undo/redo • unpredictably delightful</footer>
    </div>
  )
}

export default function App() {
  return (
    <RealityProvider>
      <InnerApp />
    </RealityProvider>
  )
}
