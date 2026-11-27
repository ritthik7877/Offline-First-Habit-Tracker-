import { useState } from 'react'
import { BottomNav, type AppSection } from './components/BottomNav'
import { Habits } from './pages/Habits'
import { Today } from './pages/Today'
import { useHabits } from './hooks/useHabits'

function App() {
  const [section, setSection] = useState<AppSection>('today')
  const habits = useHabits()

  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          className="brand"
          href="#"
          aria-label="Daymark home"
          onClick={(event) => {
            event.preventDefault()
            setSection('today')
          }}
        >
          <span className="brand-mark" aria-hidden="true">d</span>
          <span>daymark</span>
        </a>
        <BottomNav active={section} onChange={setSection} />
        <div className="local-indicator">
          <span className="local-dot" />
          Saved on this device
        </div>
      </header>

      <main className="main-content">
        {section === 'today' ? (
          <Today
            habits={habits.habits}
            completions={habits.completions}
            loading={habits.loading}
            error={habits.error}
            onToggle={habits.toggleCompletion}
            onGoToHabits={() => setSection('habits')}
          />
        ) : (
          <Habits
            habits={habits.habits}
            loading={habits.loading}
            error={habits.error}
            onCreate={habits.createHabit}
            onUpdate={habits.updateHabit}
            onArchive={habits.archiveHabit}
            onDelete={habits.deleteHabit}
          />
        )}
      </main>

    </div>
  )
}

export default App
