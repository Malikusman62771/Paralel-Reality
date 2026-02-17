import React, { useMemo } from 'react'
import { motion } from 'framer-motion'

export default function TaskItem({ task, index, onToggle, onDelete, reality }) {
  const version = task.versions[reality.mode] || task.versions.realistic
  const computedEstimate = Math.round(version.estimate * reality.current.difficultyMultiplier)

  const computedDeadline = useMemo(() => {
    const base = new Date(task.deadline)
    const adj = (version.deadlineAdjHours || 0) * 3600 * 1000
    // disaster mode makes extra pressure
    const extra = reality.mode === 'disaster' ? -3600 * 1000 * 8 : 0
    return new Date(base.getTime() + adj + extra)
  }, [task.deadline, version.deadlineAdjHours, reality.mode])

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className={`task-item ${task.completed ? 'done' : ''}`}
      draggable
      data-index={index}
    >
      <div className="task-left">
        <input type="checkbox" checked={task.completed} onChange={() => onToggle(task.id)} />
        <div className="meta">
          <div className="title">{task.title}</div>
          <div className="small">
            <span className="pill">{reality.current.label}</span>
            <span>Estimate: <strong>{computedEstimate}m</strong></span>
            <span>Deadline: {computedDeadline.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="task-right">
        <button className="danger" onClick={() => onDelete(task.id)}>Delete</button>
      </div>
    </motion.li>
  )
}
