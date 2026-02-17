import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

const REALITY_MODES = {
  optimistic: {
    id: 'optimistic',
    label: 'Optimistic',
    accent: '#22c55e',
    bg: 'linear-gradient(135deg, #f0fff4 0%, #ecfccb 100%)',
    difficultyMultiplier: 0.8,
    speedMultiplier: 1.12,
    description: 'Best-case — things finish faster and sometimes auto-complete.'
  },
  realistic: {
    id: 'realistic',
    label: 'Realistic',
    accent: '#3b82f6',
    bg: 'linear-gradient(135deg, #eff6ff 0%, #e0f2fe 100%)',
    difficultyMultiplier: 1,
    speedMultiplier: 1,
    description: 'Normal expectations, steady pace.'
  },
  disaster: {
    id: 'disaster',
    label: 'Disaster',
    accent: '#ef4444',
    bg: 'linear-gradient(135deg, #fff1f2 0%, #fee2e2 100%)',
    difficultyMultiplier: 1.6,
    speedMultiplier: 0.78,
    description: 'Worst-case — deadlines shorten, tasks duplicate, chaos.'
  }
}

const RealityContext = createContext(null)

export function RealityProvider({ children }) {
  const [mode, setMode] = useState(() => {
    try {
      const raw = localStorage.getItem('pr:mode')
      return raw || 'realistic'
    } catch (e) {
      return 'realistic'
    }
  })
  const [autoRandom, setAutoRandom] = useState(false)

  // persist
  useEffect(() => {
    try { localStorage.setItem('pr:mode', mode) } catch (e) {}
  }, [mode])

  // auto-randomize when enabled
  useEffect(() => {
    if (!autoRandom) return undefined
    const t = setInterval(() => {
      const keys = Object.keys(REALITY_MODES)
      const next = keys[Math.floor(Math.random() * keys.length)]
      setMode(next)
    }, 8000)
    return () => clearInterval(t)
  }, [autoRandom])

  const value = useMemo(() => ({
    mode,
    setMode,
    modes: REALITY_MODES,
    current: REALITY_MODES[mode],
    toggleAutoRandom: () => setAutoRandom(v => !v),
    autoRandom
  }), [mode, autoRandom])

  return (
    <RealityContext.Provider value={value}>
      {children}
    </RealityContext.Provider>
  )
}

export function useReality() {
  const ctx = useContext(RealityContext)
  if (!ctx) throw new Error('useReality must be used inside RealityProvider')
  return ctx
}

export const MODE_KEYS = Object.keys(REALITY_MODES)
export default RealityContext
