import { useState, useCallback } from 'react'

const STORAGE_KEY = 'ankimed_progress'

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveProgress(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // storage full or unavailable — silently ignore
  }
}

export function useProgress() {
  const [progress, setProgress] = useState(loadProgress)

  const markAnswered = useCallback((questionId, correct) => {
    setProgress(prev => {
      const next = {
        ...prev,
        [questionId]: { correct, answeredAt: Date.now() }
      }
      saveProgress(next)
      return next
    })
  }, [])

  const getQuestionProgress = useCallback((questionId) => {
    return progress[questionId] || null
  }, [progress])

  // Returns { answered, correct } counts for a list of question ids
  const getCategoryStats = useCallback((questionIds) => {
    let answered = 0
    let correct = 0
    for (const id of questionIds) {
      const p = progress[id]
      if (p) {
        answered++
        if (p.correct) correct++
      }
    }
    return { answered, correct, total: questionIds.length }
  }, [progress])

  const resetProgress = useCallback(() => {
    setProgress({})
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  // Streak calculation
  const getStreak = useCallback(() => {
    const dates = new Set(
      Object.values(progress).map(p => new Date(p.answeredAt).toDateString())
    )
    let streak = 0
    const today = new Date()
    for (let i = 0; i < 365; i++) {
      const d = new Date(today)
      d.setDate(today.getDate() - i)
      if (dates.has(d.toDateString())) {
        streak++
      } else if (i > 0) {
        break
      }
    }
    return streak
  }, [progress])

  return { progress, markAnswered, getQuestionProgress, getCategoryStats, resetProgress, getStreak }
}
