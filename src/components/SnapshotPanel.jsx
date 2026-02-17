import React from 'react'

export default function SnapshotPanel({ snapshots, onLoad, onDelete }) {
  return (
    <section className="snapshot-panel">
      <h3>Snapshots</h3>
      {snapshots.length === 0 ? (
        <div className="empty">No snapshots yet — save a reality snapshot to track history.</div>
      ) : (
        <ul>
          {snapshots.map(s => (
            <li key={s.id} className="snapshot-item">
              <div>
                <strong>{s.name}</strong>
                <div className="tiny">Mode: {s.mode} • {new Date(s.timestamp).toLocaleString()}</div>
              </div>
              <div>
                <button onClick={() => onLoad(s.id)}>Restore</button>
                <button className="muted" onClick={() => onDelete(s.id)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
