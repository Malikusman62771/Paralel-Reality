import { useEffect, useReducer, useCallback } from 'react'
import { nanoid } from 'nanoid'

const STORAGE_KEY = 'pr:tasks_v1'
const SNAPSHOT_KEY = 'pr:snapshots_v1'

function makeSampleTasks() {
  const in48 = (hrs = 48) => new Date(Date.now() + hrs * 3600 * 1000).toISOString()
  return [
    {
      id: nanoid(),
      title: 'Prepare presentation',
      versions: {
        optimistic: { estimate: 20, deadlineAdjHours: 24, autoCompleteChance: 0.35 },
        realistic: { estimate: 45, deadlineAdjHours: 48, autoCompleteChance: 0.05 },
        disaster: { estimate: 90, deadlineAdjHours: 12, autoCompleteChance: 0 }
      },
      deadline: in48(48),
      completed: false,
      createdAt: new Date().toISOString()
    },
    {
      id: nanoid(),
      title: 'Daily code review',
      versions: {
        optimistic: { estimate: 10, deadlineAdjHours: 12, autoCompleteChance: 0.5 },
        realistic: { estimate: 20, deadlineAdjHours: 24, autoCompleteChance: 0.1 },
        disaster: { estimate: 40, deadlineAdjHours: 6, autoCompleteChance: 0 }
      },
      deadline: in48(24),
      completed: false,
      createdAt: new Date().toISOString()
    }
  ]
}

const initialState = {
  past: [],
  present: makeSampleTasks(),
  future: [],
  snapshots: []
}

function pushPresent(state, newPresent) {
  const past = state.past.concat([state.present]).slice(-60) // limit history
  return { past, present: newPresent, future: state.future, snapshots: state.snapshots }
}

function tasksReducer(state, action) {
  switch (action.type) {
    case 'INIT':
      return action.payload

    case 'ADD_TASK': {
      const next = state.present.concat([action.payload])
      return pushPresent(state, next)
    }

    case 'UPDATE_TASK': {
      const next = state.present.map(t => (t.id === action.id ? { ...t, ...action.updates } : t))
      return pushPresent(state, next)
    }

    case 'DELETE_TASK': {
      const next = state.present.filter(t => t.id !== action.id)
      return pushPresent(state, next)
    }

    case 'TOGGLE_COMPLETE': {
      const next = state.present.map(t => (t.id === action.id ? { ...t, completed: !t.completed } : t))
      return pushPresent(state, next)
    }

    case 'REORDER': {
      const { from, to } = action
      const copy = Array.from(state.present)
      const [moved] = copy.splice(from, 1)
      copy.splice(to, 0, moved)
      return pushPresent(state, copy)
    }

    case 'APPLY_REALITY': {
      const { mode } = action
      let next = state.present.map(task => ({ ...task }))

      if (mode === 'optimistic') {
        // small chance to auto-complete some tasks
        next = next.map(t => {
          const chance = t.versions.optimistic.autoCompleteChance || 0
          if (!t.completed && Math.random() < chance) return { ...t, completed: true }
          return t
        })
      }

      if (mode === 'disaster') {
        // duplicate a random task and shorten deadlines on some
        if (next.length) {
          const idx = Math.floor(Math.random() * next.length)
          const pick = next[idx]
          const dup = {
            ...pick,
            id: nanoid(),
            title: pick.title + ' (CRITICAL DUP) ',
            deadline: new Date(Date.parse(pick.deadline) - 1000 * 60 * 60 * 6).toISOString(), // 6h earlier
            completed: false,
            createdAt: new Date().toISOString()
          }
          next.splice(idx, 0, dup)
        }
        // also make deadlines shorter across board
        next = next.map(t => ({ ...t, deadline: new Date(Date.parse(t.deadline) - 1000 * 60 * 60 * 8).toISOString() }))
      }

      // Realistic has minimal/no surprise
      return pushPresent(state, next)
    }

    case 'UNDO': {
      if (!state.past.length) return state
      const previous = state.past[state.past.length - 1]
      const past = state.past.slice(0, -1)
      const future = [state.present, ...state.future]
      return { past, present: previous, future, snapshots: state.snapshots }
    }

    case 'REDO': {
      if (!state.future.length) return state
      const [next, ...future] = state.future
      const past = state.past.concat([state.present]).slice(-60)
      return { past, present: next, future, snapshots: state.snapshots }
    }

    case 'SAVE_SNAPSHOT': {
      const snapshot = {
        id: nanoid(),
        name: action.name || `Snapshot ${new Date().toLocaleString()}`,
        timestamp: new Date().toISOString(),
        mode: action.mode,
        tasks: state.present
      }
      return { ...state, snapshots: [snapshot, ...state.snapshots].slice(0, 50) }
    }

    case 'LOAD_SNAPSHOT': {
      const snap = state.snapshots.find(s => s.id === action.id)
      if (!snap) return state
      return pushPresent(state, snap.tasks)
    }

    case 'DELETE_SNAPSHOT': {
      return { ...state, snapshots: state.snapshots.filter(s => s.id !== action.id) }
    }

    case 'CLEAR_HISTORY':
      return { past: [], present: state.present, future: [], snapshots: state.snapshots }

    default:
      return state
  }
}

export default function useTasksWithHistory() {
  const [state, dispatch] = useReducer(tasksReducer, initialState, (init) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      const snaps = localStorage.getItem(SNAPSHOT_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && parsed.present) {
          return { ...parsed, snapshots: snaps ? JSON.parse(snaps) : init.snapshots }
        }
      }
      return init
    } catch (e) {
      return init
    }
  })

  // persist
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch (e) {}
    try { localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(state.snapshots || [])) } catch (e) {}
  }, [state])

  const addTask = useCallback((task) => {
    const payload = { id: nanoid(), createdAt: new Date().toISOString(), completed: false, ...task }
    dispatch({ type: 'ADD_TASK', payload })
  }, [])

  const updateTask = useCallback((id, updates) => dispatch({ type: 'UPDATE_TASK', id, updates }), [])
  const deleteTask = useCallback((id) => dispatch({ type: 'DELETE_TASK', id }), [])
  const toggleComplete = useCallback((id) => dispatch({ type: 'TOGGLE_COMPLETE', id }), [])
  const reorder = useCallback((from, to) => dispatch({ type: 'REORDER', from, to }), [])
  const applyReality = useCallback((mode) => dispatch({ type: 'APPLY_REALITY', mode }), [])
  const undo = useCallback(() => dispatch({ type: 'UNDO' }), [])
  const redo = useCallback(() => dispatch({ type: 'REDO' }), [])
  const saveSnapshot = useCallback((name, mode) => dispatch({ type: 'SAVE_SNAPSHOT', name, mode }), [])
  const loadSnapshot = useCallback((id) => dispatch({ type: 'LOAD_SNAPSHOT', id }), [])
  const deleteSnapshot = useCallback((id) => dispatch({ type: 'DELETE_SNAPSHOT', id }), [])
  const clearHistory = useCallback(() => dispatch({ type: 'CLEAR_HISTORY' }), [])

  return {
    tasks: state.present,
    past: state.past,
    future: state.future,
    snapshots: state.snapshots,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    reorder,
    applyReality,
    undo,
    redo,
    saveSnapshot,
    loadSnapshot,
    deleteSnapshot,
    clearHistory
  }
}
