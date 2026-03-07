import { useState, useEffect, useCallback } from 'react'
import { supabase } from './lib/supabase'
import { useDarkMode } from './hooks/useDarkMode'
import { useProgress } from './hooks/useProgress'
import { useSound } from './hooks/useSound'
import { BLOCK_SIZE } from './utils/categories'
import Header from './components/Header'
import HomeScreen from './components/HomeScreen'
import BlockSelector from './components/BlockSelector'
import QuizScreen from './components/QuizScreen'
import ResultsScreen from './components/ResultsScreen'

// VIEW states
const VIEWS = {
  HOME: 'home',
  BLOCKS: 'blocks',
  QUIZ: 'quiz',
  RESULTS: 'results',
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function groupByCategory(questions) {
  const map = {}
  for (const q of questions) {
    if (!map[q.category]) map[q.category] = []
    map[q.category].push(q)
  }
  return Object.entries(map)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([category, qs]) => ({ category, questions: qs }))
}

export default function App() {
  const [dark, setDark] = useDarkMode()
  const [muted, setMuted] = useState(() => localStorage.getItem('ankimed_muted') === 'true')
  const [allQuestions, setAllQuestions] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [view, setView] = useState(VIEWS.HOME)
  const [activeCategory, setActiveCategory] = useState(null)      // string
  const [activeCategoryQuestions, setActiveCategoryQuestions] = useState([]) // all qs in category
  const [quizQuestions, setQuizQuestions] = useState([])          // shuffled subset for quiz
  const [quizResults, setQuizResults] = useState([])

  const { markAnswered, getCategoryStats, getStreak } = useProgress()
  const { playCorrect, playWrong, playClick } = useSound(muted)

  // Load questions from Supabase
  useEffect(() => {
    async function load() {
      try {
        const { data, error: err } = await supabase
          .from('questions')
          .select('*')
          .order('category')
        if (err) throw err
        setAllQuestions(data || [])
        setCategories(groupByCategory(data || []))
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Persist muted state
  useEffect(() => {
    localStorage.setItem('ankimed_muted', String(muted))
  }, [muted])

  const startQuiz = useCallback((questions, category = null) => {
    setQuizQuestions(shuffle(questions))
    setActiveCategory(category)
    setQuizResults([])
    setView(VIEWS.QUIZ)
  }, [])

  const handleStartRandom = useCallback(() => {
    startQuiz(allQuestions, null)
  }, [allQuestions, startQuiz])

  const handleSelectCategory = useCallback((category, questions) => {
    if (questions.length > BLOCK_SIZE) {
      setActiveCategory(category)
      setActiveCategoryQuestions(questions)
      setView(VIEWS.BLOCKS)
    } else {
      startQuiz(questions, category)
    }
  }, [startQuiz])

  const handleStartBlock = useCallback((blockQuestions) => {
    startQuiz(blockQuestions, activeCategory)
  }, [startQuiz, activeCategory])

  const handleQuizFinish = useCallback((results) => {
    setQuizResults(results)
    setView(VIEWS.RESULTS)
  }, [])

  const handleRepeat = useCallback(() => {
    startQuiz(quizQuestions, activeCategory)
  }, [startQuiz, quizQuestions, activeCategory])

  const handleHome = useCallback(() => {
    setView(VIEWS.HOME)
    setActiveCategory(null)
    setActiveCategoryQuestions([])
    setQuizQuestions([])
    setQuizResults([])
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-dark-bg flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">Cargando preguntas…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white dark:bg-dark-bg flex items-center justify-center px-4">
        <div className="text-center space-y-4 max-w-sm">
          <span className="material-symbols-rounded text-5xl text-red-400">wifi_off</span>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-dark-text">Error de conexión</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">{error}</p>
          <p className="text-gray-400 dark:text-gray-500 text-xs">
            Verifica que las variables de entorno de Supabase estén configuradas correctamente.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-dark-text transition-colors duration-300">
      {view !== VIEWS.QUIZ && (
        <Header
          dark={dark}
          onToggleDark={setDark}
          muted={muted}
          onToggleMuted={() => setMuted(m => !m)}
        />
      )}

      {view === VIEWS.HOME && (
        <HomeScreen
          categories={categories}
          allQuestions={allQuestions}
          onStartRandom={handleStartRandom}
          onSelectCategory={handleSelectCategory}
          getCategoryStats={getCategoryStats}
          streak={getStreak()}
          dark={dark}
        />
      )}

      {view === VIEWS.BLOCKS && (
        <BlockSelector
          category={activeCategory}
          questions={activeCategoryQuestions}
          getCategoryStats={getCategoryStats}
          onStartAll={(qs) => startQuiz(qs, activeCategory)}
          onStartBlock={handleStartBlock}
          onBack={handleHome}
        />
      )}

      {view === VIEWS.QUIZ && (
        <QuizScreen
          questions={quizQuestions}
          onFinish={handleQuizFinish}
          onExit={handleHome}
          markAnswered={markAnswered}
          playCorrect={playCorrect}
          playWrong={playWrong}
          playClick={playClick}
          dark={dark}
        />
      )}

      {view === VIEWS.RESULTS && (
        <>
          <Header
            dark={dark}
            onToggleDark={setDark}
            muted={muted}
            onToggleMuted={() => setMuted(m => !m)}
          />
          <ResultsScreen
            results={quizResults}
            category={activeCategory}
            onRepeat={handleRepeat}
            onHome={handleHome}
          />
        </>
      )}
    </div>
  )
}
