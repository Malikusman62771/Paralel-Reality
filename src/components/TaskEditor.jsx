import React, { useState } from 'react'

function defaultVersions() {
  return {
    optimistic: { estimate: 20, deadlineAdjHours: 24, autoCompleteChance: 0.25 },
    realistic: { estimate: 45, deadlineAdjHours: 48, autoCompleteChance: 0.05 },
    disaster: { estimate: 90, deadlineAdjHours: 12, autoCompleteChance: 0 }
  }
}

export default function TaskEditor({ onAdd }) {
  const [title, setTitle] = useState('')
  const [deadline, setDeadline] = useState(() => new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 16))
  const [advanced, setAdvanced] = useState(false)
  const [versions, setVersions] = useState(defaultVersions)

  function reset() {
    setTitle('')
    setDeadline(new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 16))
    setAdvanced(false)
    setVersions(defaultVersions)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    onAdd({ title: title.trim(), versions, deadline: new Date(deadline).toISOString() })
    reset()
  }

  return (
    <form className="task-editor" onSubmit={handleSubmit}>
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Task title — must have 3 realities" />

      <div className="row">
        <label>
          Deadline
          <input type="datetime-local" value={deadline} onChange={e => setDeadline(e.target.value)} />
        </label>

        <label className="advanced-toggle">
          <input type="checkbox" checked={advanced} onChange={e => setAdvanced(e.target.checked)} /> Advanced
        </label>
      </div>

      {advanced && (
        <div className="versions-grid">
          {Object.keys(versions).map(k => (
            <div key={k} className="version-card">
              <strong>{k}</strong>
              <label>Estimate (min)
                <input type="number" value={versions[k].estimate} onChange={e => setVersions(s => ({ ...s, [k]: { ...s[k], estimate: Number(e.target.value) } }))} min={1} />
              </label>
              <label>Deadline ±hours
                <input type="number" value={versions[k].deadlineAdjHours} onChange={e => setVersions(s => ({ ...s, [k]: { ...s[k], deadlineAdjHours: Number(e.target.value) } }))} />
              </label>
              <label>Auto-complete chance
                <input type="number" step="0.01" value={versions[k].autoCompleteChance} onChange={e => setVersions(s => ({ ...s, [k]: { ...s[k], autoCompleteChance: Number(e.target.value) } }))} min={0} max={1} />
              </label>
            </div>
          ))}
        </div>
      )}

      <div className="actions">
        <button type="submit">Add Task</button>
        <button type="button" className="muted" onClick={() => { setTitle(''); setAdvanced(false) }}>Clear</button>
      </div>
    </form>
  )
}
