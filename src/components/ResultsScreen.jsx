import { getCategoryConfig } from '../utils/categories'

function getEmoji(pct) {
  if (pct >= 80) return '🏆'
  if (pct >= 60) return '💪'
  if (pct >= 40) return '📚'
  return '🔄'
}

function getMessage(pct) {
  if (pct >= 80) return '¡Excelente dominio del tema!'
  if (pct >= 60) return '¡Buen trabajo! Sigue repasando.'
  if (pct >= 40) return 'Vas por buen camino. ¡No te rindas!'
  return 'Repasa el material y vuelve a intentarlo.'
}

export default function ResultsScreen({ results, category, onRepeat, onHome }) {
  const total = results.length
  const correct = results.filter(r => r.correct).length
  const wrong = total - correct
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0
  const cfg = category ? getCategoryConfig(category) : null

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6 animate-bounce-in">
        {/* Emoji + score */}
        <div className="text-center space-y-3">
          <div className="text-6xl">{getEmoji(pct)}</div>
          <div
            className="text-7xl font-bold"
            style={{ color: cfg?.color || '#3B82F6' }}
          >
            {pct}%
          </div>
          <p className="text-gray-600 dark:text-gray-400 font-medium">{getMessage(pct)}</p>
          {category && (
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold"
              style={{ backgroundColor: cfg.lightBg, color: cfg.color }}
            >
              <span className="material-symbols-rounded text-sm">{cfg.icon}</span>
              {category}
            </span>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-4 text-center space-y-1">
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{correct}</p>
            <p className="text-xs text-green-700 dark:text-green-500 font-medium">Correctas</p>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-4 text-center space-y-1">
            <p className="text-2xl font-bold text-red-500 dark:text-red-400">{wrong}</p>
            <p className="text-xs text-red-600 dark:text-red-500 font-medium">Incorrectas</p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-4 text-center space-y-1">
            <p className="text-2xl font-bold text-blue-500 dark:text-blue-400">{total}</p>
            <p className="text-xs text-blue-600 dark:text-blue-500 font-medium">Total</p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="space-y-3">
          <button
            onClick={onRepeat}
            className="w-full py-3.5 rounded-xl font-semibold text-white flex items-center justify-center gap-2
              transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
            style={{
              backgroundColor: cfg?.color || '#3B82F6',
              boxShadow: `0 4px 20px ${cfg?.color || '#3B82F6'}40`
            }}
          >
            <span className="material-symbols-rounded">replay</span>
            Repetir
          </button>
          <button
            onClick={onHome}
            className="w-full py-3.5 rounded-xl font-semibold border-2 border-gray-200 dark:border-dark-border
              text-gray-700 dark:text-gray-300 flex items-center justify-center gap-2
              hover:bg-gray-50 dark:hover:bg-dark-card transition-all duration-200 active:scale-95"
          >
            <span className="material-symbols-rounded">home</span>
            Volver al inicio
          </button>
        </div>
      </div>
    </div>
  )
}
