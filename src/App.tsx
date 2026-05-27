import { useMemo } from 'react'
import './App.css'
import { DashboardView } from './features/dashboard/DashboardView'
import { ChorePlannerView } from './features/chores/ChorePlannerView'
import { MealPlannerView } from './features/meals/MealPlannerView'
import { ShoppingListView } from './features/shopping/ShoppingListView'
import { WeeklyCalendarView } from './features/calendar/WeeklyCalendarView'
import { useHouseholdApp } from './features/app/useHouseholdApp'

type AppView = 'dashboard' | 'chores' | 'meals' | 'shopping' | 'calendar'

const viewMeta: Record<AppView, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Übersicht',
    subtitle: 'Alles Wichtige für heute und diese Woche auf einen Blick.',
  },
  chores: {
    title: 'Aufgaben',
    subtitle: 'Aufgaben anlegen, filtern und schnell abschließen.',
  },
  meals: {
    title: 'Essen',
    subtitle: 'Wünsche sammeln und den Wochenplan aufbauen.',
  },
  shopping: {
    title: 'Einkauf',
    subtitle: 'Gemeinsame Liste – offen und erledigt getrennt.',
  },
  calendar: {
    title: 'Kalender',
    subtitle: 'Wochenansicht mit Aufgaben, Mahlzeiten und Terminen.',
  },
}

function App() {
  const {
    state,
    activeUserId,
    setActiveUserId,
    usersById,
    view,
    setView,
    weekDates,
    fairness,
    fairnessMessage,
    todayTasks,
    upcomingTasks,
    todayMeals,
    openShoppingItems,
    recentThankYous,
    addTask,
    updateTaskStatus,
    completeTask,
    sendThankYou,
    addMealWish,
    addMealPlanEntry,
    addShoppingItem,
    toggleShoppingItem,
    addMealIngredientsToShopping,
  } = useHouseholdApp()

  const thankYouCompletionIds = useMemo(
    () =>
      new Set(
        state.thankYous
          .filter((entry) => entry.fromUserId === activeUserId)
          .map((entry) => entry.taskCompletionId),
      ),
    [state.thankYous, activeUserId],
  )

  const meta = viewMeta[view as AppView]

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-brand">
          <span className="topbar-eyebrow">NestPlan</span>
          <span className="topbar-sep" aria-hidden="true" />
          <span className="topbar-name">{state.household.name}</span>
        </div>
        <select
          className="user-switcher"
          value={activeUserId}
          onChange={(event) => setActiveUserId(event.target.value)}
          aria-label="Aktiven Nutzer wechseln"
        >
          {state.users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      </header>

      <main>
        <div className="page-header">
          <h2 className="page-title">{meta.title}</h2>
          <p className="page-subtitle">{meta.subtitle}</p>
        </div>

        {view === 'dashboard' ? (
          <DashboardView
            usersById={usersById}
            fairness={fairness}
            todayTasks={todayTasks}
            upcomingTasks={upcomingTasks}
            todayMeals={todayMeals}
            openShoppingCount={openShoppingItems.length}
            fairnessMessage={fairnessMessage}
            recentThankYous={recentThankYous}
            onNavigate={setView}
          />
        ) : null}

        {view === 'chores' ? (
          <ChorePlannerView
            activeUserId={activeUserId}
            users={state.users}
            usersById={usersById}
            tasks={state.tasks}
            completions={state.completions}
            thankYouCompletionIds={thankYouCompletionIds}
            onAddTask={addTask}
            onCompleteTask={completeTask}
            onUpdateStatus={updateTaskStatus}
            onThank={sendThankYou}
          />
        ) : null}

        {view === 'meals' ? (
          <MealPlannerView
            users={state.users}
            usersById={usersById}
            weekDates={weekDates}
            mealWishes={state.mealWishes}
            mealPlanEntries={state.mealPlanEntries}
            onAddWish={addMealWish}
            onAddMealPlan={addMealPlanEntry}
          />
        ) : null}

        {view === 'shopping' ? (
          <ShoppingListView
            usersById={usersById}
            shoppingItems={state.shoppingItems}
            mealPlanEntries={state.mealPlanEntries}
            onAddItem={addShoppingItem}
            onToggleItem={toggleShoppingItem}
            onAddMealIngredients={addMealIngredientsToShopping}
          />
        ) : null}

        {view === 'calendar' ? (
          <WeeklyCalendarView
            weekDates={weekDates}
            usersById={usersById}
            tasks={state.tasks}
            mealPlanEntries={state.mealPlanEntries}
            calendarEvents={state.calendarEvents}
          />
        ) : null}
      </main>

      <nav className="bottom-nav" aria-label="Hauptnavigation">
        <div className="nav-brand" aria-hidden="true">
          <span className="nav-brand-logo">🏡</span>
          <span className="nav-brand-name">{state.household.name}</span>
        </div>

        <button
          className={`nav-item${view === 'dashboard' ? ' active' : ''}`}
          aria-current={view === 'dashboard' ? 'page' : undefined}
          onClick={() => setView('dashboard')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>Übersicht</span>
        </button>

        <button
          className={`nav-item${view === 'chores' ? ' active' : ''}`}
          aria-current={view === 'chores' ? 'page' : undefined}
          onClick={() => setView('chores')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="9 11 12 14 22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
          <span>Aufgaben</span>
        </button>

        <button
          className={`nav-item${view === 'meals' ? ' active' : ''}`}
          aria-current={view === 'meals' ? 'page' : undefined}
          onClick={() => setView('meals')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
            <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
            <line x1="6" y1="1" x2="6" y2="4" />
            <line x1="10" y1="1" x2="10" y2="4" />
            <line x1="14" y1="1" x2="14" y2="4" />
          </svg>
          <span>Essen</span>
        </button>

        <button
          className={`nav-item${view === 'shopping' ? ' active' : ''}`}
          aria-current={view === 'shopping' ? 'page' : undefined}
          onClick={() => setView('shopping')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61H19.4a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          <span>Einkauf</span>
        </button>

        <button
          className={`nav-item${view === 'calendar' ? ' active' : ''}`}
          aria-current={view === 'calendar' ? 'page' : undefined}
          onClick={() => setView('calendar')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>Kalender</span>
        </button>
      </nav>
    </div>
  )
}

export default App
