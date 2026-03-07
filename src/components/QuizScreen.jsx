import { useState, useEffect, useCallback } from 'react'
import { getCategoryConfig } from '../utils/categories'
import ErrorReportModal from './ErrorReportModal'

const LETTERS = ['A', 'B', 'C', 'D']

export default function QuizScreen({ questions, onFinish, onExit, markAnswered, playCorrect, playWrong, playClick, dark }) {
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [reportedIds, setReportedIds] = useState(new Set())
  const [showReport, setShowReport] = useState(false)
  const [showExitConfirm, setShowExitConfirm] = useState(false)
  const [results, setResults] = useState([])
  const [shakeAnswer, setShakeAnswer] = useState(null)

  const question = questions[index]
  const cfg = getCategoryConfig(question?.category)
  const answered = selected !== null
  const isLast = index === questions.length - 1
  const options = [question?.option_a, question?.option_b, question?.option_c, question?.option_d]

  const handleSelect = useCallback((i) => {
    if (answered) return
    setSelected(i)
    const correct = i === question.correct
    if (correct) {
      playCorrect()
    } else {
      setShakeAnswer(i)
      setTimeout(() => setShakeAnswer(null), 500)
      playWrong()
    }
    markAnswered(question.id, correct)
    setResults(prev => [...prev, { question, selected: i, correct }])
  }, [answered, question, playCorrect, playWrong, markAnswered])

  const handleNext = useCallback(() => {
    if (!answered) return
    playClick()
    if (isLast) {
      onFinish(results)
    } else {
      setIndex(i => i + 1)
      setSelected(null)
    }
  }, [answered, isLast, results, onFinish, playClick])

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e) {
      const k = e.key.toLowerCase()
      if (answered) {
        if (k === 'enter' || k === ' ') {
          e.preventDefault()
          handleNext()
        }
        return
      }
      const idx = ['1','2','3','4'].indexOf(k)
      const aidx = ['a','b','c','d'].indexOf(k)
      if (idx !== -1) handleSelect(idx)
      else if (aidx !== -1) handleSelect(aidx)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answered, handleNext, handleSelect])

  if (!question) return null

  const bgStyle = dark
    ? { backgroundColor: cfg.darkBg }
    : { backgroundColor: cfg.lightBg }

  const reported = reportedIds.has(question.id)

  return (
    <div
      className="min-h-screen transition-colors duration-500"
      style={bgStyle}
    >
      {showReport && (
        <ErrorReportModal
          question={question}
          onClose={() => setShowReport(false)}
          onReported={(id) => setReportedIds(prev => new Set([...prev, id]))}
        />
      )}

      {/* Exit confirmation dialog */}
      {showExitConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
          onClick={(e) => e.target === e.currentTarget && setShowExitConfirm(false)}
        >
          <div className="w-full max-w-sm bg-white dark:bg-dark-card rounded-2xl shadow-2xl p-6 space-y-4 animate-bounce-in">
            <div className="flex items-center gap-3">
              <span className="material-symbols-rounded text-amber-500">warning</span>
              <h2 className="font-semibold text-gray-900 dark:text-dark-text">¿Salir del cuestionario?</h2>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Perderás el progreso actual de esta sesión.
            </p>
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-dark-border
                  text-gray-600 dark:text-gray-400 font-medium hover:bg-gray-50 dark:hover:bg-dark-border transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={onExit}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-colors active:scale-95"
              >
                Salir
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm font-medium text-gray-500 dark:text-gray-400">
            <button
              onClick={() => setShowExitConfirm(true)}
              className="flex items-center gap-1 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <span className="material-symbols-rounded text-base">arrow_back</span>
              <span>Salir</span>
            </button>
            <span>{Math.round(((index) / questions.length) * 100)}%</span>
          </div>
          <div className="flex justify-center text-xs text-gray-400 dark:text-gray-500">
            Pregunta {index + 1} de {questions.length}
          </div>
          <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${((index) / questions.length) * 100}%`,
                backgroundColor: cfg.color
              }}
            />
          </div>
        </div>

        {/* Question card */}
        <div
          key={question.id}
          className="bg-white dark:bg-dark-card rounded-2xl shadow-sm p-6 space-y-4 animate-slide-in"
        >
          {/* Badge */}
          <div className="flex items-center justify-between">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
              style={{ backgroundColor: cfg.lightBg, color: cfg.color }}
            >
              <span className="material-symbols-rounded text-sm">{cfg.icon}</span>
              {question.category}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500">#{index + 1}</span>
          </div>

          {/* Question text */}
          <p className="text-gray-900 dark:text-dark-text text-lg font-medium leading-relaxed">
            {question.question}
          </p>

          {/* Options */}
          <div className="space-y-2.5 pt-1">
            {options.map((opt, i) => {
              const isSelected = selected === i
              const isCorrect = question.correct === i
              let state = 'idle'
              if (answered) {
                if (isCorrect) state = 'correct'
                else if (isSelected) state = 'wrong'
                else state = 'dimmed'
              }

              return (
                <button
                  key={i}
                  onClick={() => handleSelect(i)}
                  disabled={answered}
                  className={`group w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left
                    transition-all duration-200
                    ${state === 'idle' ? 'border-gray-200 dark:border-dark-border hover:border-gray-300 dark:hover:border-gray-500 hover:translate-x-1 bg-white dark:bg-dark-card' : ''}
                    ${state === 'correct' ? 'border-green-400 bg-green-50 dark:bg-green-900/20 animate-bounce-in' : ''}
                    ${state === 'wrong' ? `border-red-400 bg-red-50 dark:bg-red-900/20 ${shakeAnswer === i ? 'animate-shake' : ''}` : ''}
                    ${state === 'dimmed' ? 'border-gray-100 dark:border-dark-border/50 bg-gray-50 dark:bg-dark-card/50 opacity-40' : ''}
                    disabled:cursor-default`}
                >
                  {/* Letter badge */}
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 transition-colors duration-200
                      ${state === 'idle' ? 'bg-gray-100 dark:bg-dark-border text-gray-500 dark:text-gray-400 group-hover:text-white' : ''}
                      ${state === 'correct' ? 'bg-green-500 text-white' : ''}
                      ${state === 'wrong' ? 'bg-red-500 text-white' : ''}
                      ${state === 'dimmed' ? 'bg-gray-100 dark:bg-dark-border text-gray-400' : ''}`}
                    style={state === 'idle' ? { '--hover-bg': cfg.color } : {}}
                  >
                    {state === 'correct' && (
                      <span className="material-symbols-rounded text-sm">check</span>
                    )}
                    {state === 'wrong' && (
                      <span className="material-symbols-rounded text-sm">close</span>
                    )}
                    {(state === 'idle' || state === 'dimmed') && LETTERS[i]}
                  </span>

                  <span
                    className={`text-sm leading-snug
                      ${state === 'correct' ? 'text-green-800 dark:text-green-300 font-medium' : ''}
                      ${state === 'wrong' ? 'text-red-700 dark:text-red-300' : ''}
                      ${state === 'idle' ? 'text-gray-700 dark:text-gray-300' : ''}
                      ${state === 'dimmed' ? 'text-gray-500 dark:text-gray-500' : ''}`}
                  >
                    {opt}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Explanation */}
          {answered && (
            <div
              className={`rounded-xl p-4 animate-slide-in border-l-4
                ${selected === question.correct
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-400'
                  : 'bg-red-50 dark:bg-red-900/20 border-red-400'
                }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`material-symbols-rounded text-base
                    ${selected === question.correct ? 'text-green-600' : 'text-red-500'}`}
                >
                  {selected === question.correct ? 'check_circle' : 'info'}
                </span>
                <span
                  className={`text-sm font-semibold
                    ${selected === question.correct ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
                >
                  {selected === question.correct ? '¡Correcto!' : 'Incorrecto'}
                </span>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {question.explanation}
              </p>
            </div>
          )}
        </div>

        {/* Bottom actions */}
        {answered && (
          <div className="flex items-center gap-3 animate-fade-in">
            <button
              onClick={() => setShowReport(true)}
              disabled={reported}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-colors
                ${reported
                  ? 'text-green-600 bg-green-50 dark:bg-green-900/20 cursor-default'
                  : 'text-gray-400 dark:text-gray-500 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20'
                }`}
            >
              <span className="material-symbols-rounded text-base">
                {reported ? 'check_circle' : 'flag'}
              </span>
              <span>{reported ? 'Error notificado' : 'Notificar error'}</span>
            </button>

            <button
              onClick={handleNext}
              className="flex-1 py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2
                transition-all duration-200 hover:-translate-y-0.5 active:scale-95 shadow-md hover:shadow-lg"
              style={{ backgroundColor: cfg.color, boxShadow: `0 4px 16px ${cfg.color}40` }}
            >
              {isLast ? 'Ver resultados' : 'Siguiente pregunta'}
              <span className="material-symbols-rounded text-xl">
                {isLast ? 'emoji_events' : 'arrow_forward'}
              </span>
            </button>
          </div>
        )}

        {/* Keyboard hint */}
        {!answered && (
          <p className="text-center text-xs text-gray-400 dark:text-gray-600 animate-fade-in">
            Presiona <kbd className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-dark-border text-gray-500 dark:text-gray-400 font-mono text-xs">A</kbd>
            {' '}<kbd className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-dark-border text-gray-500 dark:text-gray-400 font-mono text-xs">B</kbd>
            {' '}<kbd className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-dark-border text-gray-500 dark:text-gray-400 font-mono text-xs">C</kbd>
            {' '}<kbd className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-dark-border text-gray-500 dark:text-gray-400 font-mono text-xs">D</kbd>
            {' '}para responder
          </p>
        )}
      </div>
    </div>
  )
}
