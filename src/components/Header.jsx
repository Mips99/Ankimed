export default function Header({ dark, onToggleDark, muted, onToggleMuted }) {
  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-dark-bg/80 backdrop-blur border-b border-gray-200 dark:border-dark-border">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-rounded text-blue-500 text-2xl select-none">school</span>
          <span className="font-bold text-gray-900 dark:text-dark-text tracking-tight text-lg leading-none">
            AnkiMed <span className="text-blue-500">PRO</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleMuted}
            aria-label={muted ? 'Activar sonido' : 'Silenciar'}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-card transition-colors"
          >
            <span className="material-symbols-rounded text-xl">
              {muted ? 'volume_off' : 'volume_up'}
            </span>
          </button>
          <button
            onClick={() => onToggleDark(!dark)}
            aria-label={dark ? 'Modo claro' : 'Modo oscuro'}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-card transition-colors"
          >
            <span className="material-symbols-rounded text-xl">
              {dark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
