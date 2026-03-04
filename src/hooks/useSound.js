import { useCallback, useRef } from 'react'

export function useSound(muted) {
  const audioCtxRef = useRef(null)

  const getCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
    return audioCtxRef.current
  }, [])

  const playTone = useCallback((frequency, type, duration, startTime, gainVal = 0.3) => {
    const ctx = getCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = type
    osc.frequency.setValueAtTime(frequency, startTime)
    gain.gain.setValueAtTime(gainVal, startTime)
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration)
    osc.start(startTime)
    osc.stop(startTime + duration)
  }, [getCtx])

  const playCorrect = useCallback(() => {
    if (muted) return
    const ctx = getCtx()
    const now = ctx.currentTime
    playTone(440, 'sine', 0.15, now)
    playTone(660, 'sine', 0.2, now + 0.15)
  }, [muted, getCtx, playTone])

  const playWrong = useCallback(() => {
    if (muted) return
    const ctx = getCtx()
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(280, now)
    osc.frequency.linearRampToValueAtTime(180, now + 0.3)
    gain.gain.setValueAtTime(0.3, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
    osc.start(now)
    osc.stop(now + 0.3)
  }, [muted, getCtx])

  const playClick = useCallback(() => {
    if (muted) return
    const ctx = getCtx()
    const now = ctx.currentTime
    playTone(520, 'sine', 0.08, now, 0.15)
  }, [muted, getCtx, playTone])

  return { playCorrect, playWrong, playClick }
}
