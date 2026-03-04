import { getCategoryConfig } from '../utils/categories'

export default function CategoryCard({ category, count, stats, onClick, dark }) {
  const cfg = getCategoryConfig(category)
  const pct = stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0

  return (
    <button
      onClick={onClick}
      className="group w-full text-left rounded-2xl p-4 border transition-all duration-200
        bg-white dark:bg-dark-card border-gray-200 dark:border-dark-border
        hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
    >
      {/* Icon + Name */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: dark ? cfg.darkBg : cfg.lightBg }}
        >
          <span
            className="material-symbols-rounded text-xl"
            style={{ color: cfg.color }}
          >
            {cfg.icon}
          </span>
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 dark:text-dark-text text-sm truncate">
            {category}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {count} {count === 1 ? 'pregunta' : 'preguntas'}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-400 dark:text-gray-500">Progreso</span>
          <span className="text-xs font-medium" style={{ color: cfg.color }}>
            {pct}%
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-gray-100 dark:bg-dark-border overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, backgroundColor: cfg.color }}
          />
        </div>
      </div>
    </button>
  )
}
