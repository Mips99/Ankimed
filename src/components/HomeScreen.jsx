import CategoryCard from './CategoryCard'
import { BLOCK_SIZE } from '../utils/categories'

export default function HomeScreen({ categories, allQuestions, onStartRandom, onSelectCategory, getCategoryStats, streak, dark }) {
  const totalQuestions = allQuestions.length
  const totalCategories = categories.length

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Hero */}
      <div className="text-center space-y-2 animate-fade-in">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-dark-text">
          Medicina Interna
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Preguntas de medicina interna organizadas por especialidad
        </p>
        <div className="flex items-center justify-center gap-4 text-sm text-gray-400 dark:text-gray-500 pt-1">
          <span className="flex items-center gap-1">
            <span className="material-symbols-rounded text-base">quiz</span>
            {totalQuestions} preguntas
          </span>
          <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
          <span className="flex items-center gap-1">
            <span className="material-symbols-rounded text-base">category</span>
            {totalCategories} especialidades
          </span>
        </div>
      </div>

      {/* Random mode button */}
      <button
        onClick={onStartRandom}
        className="w-full py-4 px-6 rounded-2xl font-semibold text-white text-lg
          bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700
          shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40
          transition-all duration-200 hover:-translate-y-0.5 active:scale-95
          flex items-center justify-center gap-3"
      >
        <span className="material-symbols-rounded text-2xl">shuffle</span>
        Modo Aleatorio — Todas las preguntas
      </button>

      {/* Categories grid */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
          Especialidades
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map(({ category, questions }) => (
            <CategoryCard
              key={category}
              category={category}
              count={questions.length}
              stats={getCategoryStats(questions.map(q => q.id))}
              onClick={() => onSelectCategory(category, questions)}
              dark={dark}
            />
          ))}
        </div>
      </div>

      {/* Footer streak */}
      {streak > 0 && (
        <div className="flex items-center justify-center gap-2 text-sm text-amber-500 font-medium pt-2 pb-4 animate-fade-in">
          <span className="text-xl">🔥</span>
          <span>{streak} {streak === 1 ? 'día' : 'días'} de racha consecutiva</span>
        </div>
      )}
    </div>
  )
}
