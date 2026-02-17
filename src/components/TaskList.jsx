import React, { useRef } from 'react'
import { AnimatePresence } from 'framer-motion'
import TaskItem from './TaskItem'

export default function TaskList({ tasks, onToggle, onDelete, onReorder, reality }) {
  const dragIndex = useRef(null)

  function handleDragStart(e) {
    dragIndex.current = Number(e.currentTarget.dataset.index)
    e.dataTransfer.effectAllowed = 'move'
  }

  function handleDragOver(e) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  function handleDrop(e) {
    e.preventDefault()
    const to = Number(e.currentTarget.dataset.index)
    const from = dragIndex.current
    if (from === null || Number.isNaN(to)) return
    if (from !== to) onReorder(from, to)
    dragIndex.current = null
  }

  return (
    <ul className="task-list">
      <AnimatePresence>
        {tasks.map((t, i) => (
          <div
            key={t.id}
            data-index={i}
            draggable
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <TaskItem task={t} index={i} onToggle={onToggle} onDelete={onDelete} reality={reality} />
          </div>
        ))}
      </AnimatePresence>
    </ul>
  )
}
