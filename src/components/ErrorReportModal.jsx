import { useState } from 'react'
import { supabase } from '../lib/supabase'

const REASONS = [
  { key: 'wrong_answer', label: 'La respuesta correcta está mal' },
  { key: 'bad_explanation', label: 'La explicación es incorrecta' },
  { key: 'unclear', label: 'La pregunta es confusa o ambigua' },
  { key: 'other', label: 'Otro error' },
]

export default function ErrorReportModal({ question, onClose, onReported }) {
  const [reason, setReason] = useState('')
  const [comment, setComment] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit() {
    if (!reason) return
    setSending(true)
    try {
      await supabase.from('reports').insert({
        question_id: question.id,
        reason,
        comment: comment.trim() || null,
      })
    } catch {
      // network error — still mark as reported for UX
    } finally {
      setSending(false)
      setSent(true)
      setTimeout(() => {
        onReported(question.id)
        onClose()
      }, 1000)
    }
  }

  const preview = question.question.length > 80
    ? question.question.slice(0, 80) + '…'
    : question.question

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md bg-white dark:bg-dark-card rounded-2xl shadow-2xl animate-bounce-in overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-100 dark:border-dark-border">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2 text-amber-500">
              <span className="material-symbols-rounded">flag</span>
              <span className="font-semibold">Notificar error</span>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-border transition-colors"
            >
              <span className="material-symbols-rounded text-lg">close</span>
            </button>
          </div>
          <p className="text-sm text-gray-400 dark:text-gray-500 line-clamp-2">{preview}</p>
        </div>

        {/* Body */}
        <div className="px-6 py-4 space-y-3">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">¿Cuál es el problema?</p>
          {REASONS.map(r => (
            <label
              key={r.key}
              className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all
                ${reason === r.key
                  ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
                  : 'border-gray-200 dark:border-dark-border hover:border-gray-300 dark:hover:border-gray-500 text-gray-700 dark:text-gray-300'
                }`}
            >
              <input
                type="radio"
                className="sr-only"
                name="reason"
                value={r.key}
                checked={reason === r.key}
                onChange={() => setReason(r.key)}
              />
              <span
                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0
                  ${reason === r.key ? 'border-amber-400' : 'border-gray-300 dark:border-gray-600'}`}
              >
                {reason === r.key && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 block" />
                )}
              </span>
              <span className="text-sm">{r.label}</span>
            </label>
          ))}

          <textarea
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Comentario adicional (opcional)"
            rows={2}
            className="w-full mt-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-dark-border
              bg-gray-50 dark:bg-dark-bg text-gray-800 dark:text-dark-text text-sm resize-none
              focus:outline-none focus:ring-2 focus:ring-amber-400 placeholder-gray-400"
          />
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-dark-border
              text-gray-600 dark:text-gray-400 font-medium hover:bg-gray-50 dark:hover:bg-dark-border transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={!reason || sending || sent}
            className={`flex-1 py-2.5 rounded-xl font-semibold text-white transition-all
              ${sent
                ? 'bg-green-500'
                : reason
                  ? 'bg-amber-500 hover:bg-amber-600 active:scale-95'
                  : 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed'
              }`}
          >
            {sent ? '✓ Enviado' : sending ? 'Enviando…' : 'Enviar'}
          </button>
        </div>
      </div>
    </div>
  )
}
