import { Card } from '../../components/shared/Card'
import type { MealPlanEntry, Task, ThankYou, User } from '../../types/models'
import { formatShortDate } from '../../utils/date'
import type { FairnessBreakdown } from '../../utils/fairness'

interface DashboardViewProps {
  usersById: Map<string, User>
  fairness: FairnessBreakdown[]
  todayTasks: Task[]
  upcomingTasks: Task[]
  todayMeals: MealPlanEntry[]
  openShoppingCount: number
  fairnessMessage: string
  recentThankYous: ThankYou[]
  onNavigate: (view: 'dashboard' | 'chores' | 'meals' | 'shopping' | 'calendar') => void
}

export const DashboardView = ({
  usersById,
  fairness,
  todayTasks,
  upcomingTasks,
  todayMeals,
  openShoppingCount,
  fairnessMessage,
  recentThankYous,
  onNavigate,
}: DashboardViewProps) => {
  const [firstFairness, secondFairness] = fairness

  return (
    <section className="content-grid">
      <Card title="Schnellstart" subtitle="Direkt zu den nächsten Schritten">
        <div className="quick-actions">
          <button className="btn btn-primary" onClick={() => onNavigate('chores')}>
            Aufgabe anlegen
          </button>
          <button className="btn" onClick={() => onNavigate('meals')}>
            Essen planen
          </button>
          <button className="btn" onClick={() => onNavigate('shopping')}>
            Einkauf ergänzen
          </button>
          <button className="btn" onClick={() => onNavigate('calendar')}>
            Woche ansehen
          </button>
        </div>
      </Card>

      <Card title="Heute im Haushalt" subtitle="Fällige Aufgaben heute">
        {todayTasks.length === 0 ? (
          <p className="muted">Gerade keine dringenden Aufgaben.</p>
        ) : (
          <ul className="list">
            {todayTasks.map((task) => (
              <li key={task.id} className="list-row">
                <div>
                  <strong>{task.title}</strong>
                  <p className="muted">Zugewiesen an {usersById.get(task.assignedUserId)?.name}</p>
                </div>
                <span>{task.estimatedEffortMinutes} Min</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Diese Woche" subtitle="Offene Aufgaben in dieser Woche">
        {upcomingTasks.length === 0 ? (
          <p className="muted">Diese Woche ist alles entspannt.</p>
        ) : (
          <ul className="list">
            {upcomingTasks.slice(0, 5).map((task) => (
              <li key={task.id} className="list-row">
                <div>
                  <strong>{task.title}</strong>
                  <p className="muted">{formatShortDate(task.dueDate)}</p>
                </div>
                <span>{usersById.get(task.assignedUserId)?.name}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Essen heute" subtitle="Geplante Mahlzeiten">
        {todayMeals.length === 0 ? (
          <p className="muted">Noch nichts eingeplant.</p>
        ) : (
          <ul className="list">
            {todayMeals.map((meal) => (
              <li key={meal.id} className="list-row">
                <div>
                  <strong>{meal.mealName}</strong>
                  <p className="muted">{meal.mealType}</p>
                </div>
                <span>Kocht: {usersById.get(meal.assignedCookUserId)?.name}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Einkauf" subtitle="Offene gemeinsame Artikel">
        <p className="stat-number">{openShoppingCount}</p>
        <p className="muted">Artikel noch offen</p>
      </Card>

      <Card title="Fairness" subtitle="Verteilung diese Woche">
        {firstFairness && secondFairness ? (
          <div className="fairness-meter" role="img" aria-label="Fairness-Verteilung diese Woche">
            <div
              className="fairness-meter-segment fairness-meter-segment--first"
              style={{ width: `${firstFairness.percentage}%` }}
            />
            <div
              className="fairness-meter-segment fairness-meter-segment--second"
              style={{ width: `${secondFairness.percentage}%` }}
            />
          </div>
        ) : null}
        <p>{fairnessMessage}</p>
        <p className="muted">Leichtgewichtiges Tracking, freundlich und transparent.</p>
      </Card>

      <Card title="Letzte Danke" subtitle="Kleine Wertschätzung im Alltag">
        {recentThankYous.length === 0 ? (
          <p className="muted">Noch keine Danke-Reaktionen.</p>
        ) : (
          <ul className="list">
            {recentThankYous.map((reaction) => (
              <li key={reaction.id} className="list-row list-row--stacked">
                <strong>
                  {usersById.get(reaction.fromUserId)?.name} hat sich bei {usersById.get(reaction.toUserId)?.name} bedankt
                </strong>
                <p className="muted">{reaction.message}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  )
}
