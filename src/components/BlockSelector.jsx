import { getCategoryConfig, BLOCK_SIZE } from '../utils/categories'

export default function BlockSelector({ category, questions, getCategoryStats, onStartAll, onStartBlock, onBack }) {
  const cfg = getCategoryConfig(category)
  const blocks = []
  for (let i = 0; i < questions.length; i += BLOCK_SIZE) {
    blocks.push(questions.slice(i, i + BLOCK_SIZE))
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6 animate-slide-in">
      {/* Back + Header */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
      >
        <span className="material-symbols-rounded text-lg">arrow_back</span>
        Volver al inicio
      </button>

      <div className="flex items-center gap-4">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ backgroundColor: cfg.lightBg }}
        >
          <span className="material-symbols-rounded text-3xl" style={{ color: cfg.color }}>
            {cfg.icon}
          </span>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-text">{category}</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">{questions.length} preguntas · {blocks.length} bloques</p>
        </div>
      </div>

      {/* All questions button */}
      <button
        onClick={() => onStartAll(questions)}
        className="w-full py-3.5 px-5 rounded-xl font-semibold text-white
          flex items-center justify-center gap-2 transition-all duration-200
          hover:-translate-y-0.5 active:scale-95 shadow-lg hover:shadow-xl"
        style={{ backgroundColor: cfg.color, boxShadow: `0 4px 20px ${cfg.color}40` }}
      >
        <span className="material-symbols-rounded">shuffle</span>
        Todas las preguntas (aleatorio)
      </button>

      {/* Blocks list */}
      <div className="space-y-2">
        <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          Bloques de {BLOCK_SIZE} preguntas
        </p>
        {blocks.map((blockQuestions, i) => {
          const stats = getCategoryStats(blockQuestions.map(q => q.id))
          const pct = stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0
          return (
            <button
              key={i}
              onClick={() => onStartBlock(blockQuestions)}
              className="w-full rounded-xl p-4 border bg-white dark:bg-dark-card border-gray-200 dark:border-dark-border
                hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all duration-200 text-left"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                    style={{ backgroundColor: cfg.color }}
                  >
                    {i + 1}
                  </span>
                  <span className="font-medium text-gray-900 dark:text-dark-text">
                    Bloque {i + 1}
                  </span>
                </div>
                <span className="text-sm text-gray-400 dark:text-gray-500">
                  {blockQuestions.length} preguntas
                </span>
              </div>
              <div className="space-y-1 pl-10">
                <div className="flex justify-between">
                  <span className="text-xs text-gray-400">{pct}% completado</span>
                  <span className="text-xs text-gray-400">{stats.answered}/{stats.total}</span>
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
        })}
      </div>
    </div>
  )
}
