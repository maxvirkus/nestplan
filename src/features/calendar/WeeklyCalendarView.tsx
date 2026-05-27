import { useMemo, useState } from 'react'
import type { CalendarEvent, MealPlanEntry, Task, User } from '../../types/models'
import { fromIsoDate, toIsoDate } from '../../utils/date'

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
const MONTHS = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
]
const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Frühstück',
  lunch: 'Mittagessen',
  dinner: 'Abendessen',
}

function getGridStart(year: number, month: number): Date {
  const firstDay = new Date(year, month, 1)
  const dow = firstDay.getDay() // 0=So, 1=Mo, ..., 6=Sa
  const offset = dow === 0 ? -6 : 1 - dow // verschieben auf Montag
  const start = new Date(firstDay)
  start.setDate(start.getDate() + offset)
  return start
}

interface WeeklyCalendarViewProps {
  weekDates: string[]
  usersById: Map<string, User>
  tasks: Task[]
  mealPlanEntries: MealPlanEntry[]
  calendarEvents: CalendarEvent[]
}

export const WeeklyCalendarView = ({
  usersById,
  tasks,
  mealPlanEntries,
  calendarEvents,
}: WeeklyCalendarViewProps) => {
  const todayStr = toIsoDate(new Date())
  const todayDate = new Date()
  const [dispYear, setDispYear] = useState(todayDate.getFullYear())
  const [dispMonth, setDispMonth] = useState(todayDate.getMonth())
  const [selected, setSelected] = useState<string | null>(todayStr)

  // 42-Zellen-Gitter (6 Wochen)
  const cells = useMemo(() => {
    const start = getGridStart(dispYear, dispMonth)
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start)
      d.setDate(d.getDate() + i)
      return toIsoDate(d)
    })
  }, [dispYear, dispMonth])

  const tasksByDate = useMemo(() => {
    const m = new Map<string, Task[]>()
    for (const task of tasks) {
      if (!m.has(task.dueDate)) m.set(task.dueDate, [])
      m.get(task.dueDate)!.push(task)
    }
    return m
  }, [tasks])

  const mealsByDate = useMemo(() => {
    const m = new Map<string, MealPlanEntry[]>()
    for (const meal of mealPlanEntries) {
      if (!m.has(meal.date)) m.set(meal.date, [])
      m.get(meal.date)!.push(meal)
    }
    return m
  }, [mealPlanEntries])

  const eventsByDate = useMemo(() => {
    const m = new Map<string, CalendarEvent[]>()
    for (const ev of calendarEvents) {
      if (!m.has(ev.date)) m.set(ev.date, [])
      m.get(ev.date)!.push(ev)
    }
    return m
  }, [calendarEvents])

  const prevMonth = () => {
    if (dispMonth === 0) { setDispMonth(11); setDispYear(dispYear - 1) }
    else setDispMonth(dispMonth - 1)
  }
  const nextMonth = () => {
    if (dispMonth === 11) { setDispMonth(0); setDispYear(dispYear + 1) }
    else setDispMonth(dispMonth + 1)
  }

  const selTasks = selected ? (tasksByDate.get(selected) ?? []) : []
  const selMeals = selected ? (mealsByDate.get(selected) ?? []) : []
  const selEvents = selected ? (eventsByDate.get(selected) ?? []) : []
  const hasDetail = selTasks.length > 0 || selMeals.length > 0 || selEvents.length > 0

  const selectedLabel = selected
    ? new Intl.DateTimeFormat('de-DE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(fromIsoDate(selected))
    : ''

  return (
    <section className="content-grid">
      <div className="month-calendar">
        {/* Monats-Header */}
        <div className="month-cal-header">
          <button className="btn month-cal-nav" onClick={prevMonth} aria-label="Vorheriger Monat">
            ‹
          </button>
          <span className="month-cal-title">
            {MONTHS[dispMonth]} {dispYear}
          </span>
          <button className="btn month-cal-nav" onClick={nextMonth} aria-label="Nächster Monat">
            ›
          </button>
        </div>

        {/* Wochentag-Kopfzeile */}
        <div className="month-cal-weekdays">
          {WEEKDAYS.map((w) => (
            <div key={w} className="month-cal-wday">
              {w}
            </div>
          ))}
        </div>

        {/* Tages-Gitter */}
        <div className="month-cal-grid">
          {cells.map((dateStr) => {
            const d = fromIsoDate(dateStr)
            const inMonth = d.getMonth() === dispMonth && d.getFullYear() === dispYear
            const isToday = dateStr === todayStr
            const isSel = dateStr === selected
            const hasTasks = (tasksByDate.get(dateStr) ?? []).length > 0
            const hasMeals = (mealsByDate.get(dateStr) ?? []).length > 0
            const hasEvents = (eventsByDate.get(dateStr) ?? []).length > 0

            return (
              <button
                key={dateStr}
                type="button"
                className={[
                  'month-cal-cell',
                  !inMonth ? 'month-cal-cell--outside' : '',
                  isToday ? 'month-cal-cell--today' : '',
                  isSel ? 'month-cal-cell--selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => setSelected(isSel ? null : dateStr)}
              >
                <span className="month-cal-day-num">{d.getDate()}</span>
                <div className="month-cal-dots">
                  {hasTasks && <span className="month-cal-dot month-cal-dot--task" />}
                  {hasMeals && <span className="month-cal-dot month-cal-dot--meal" />}
                  {hasEvents && <span className="month-cal-dot month-cal-dot--event" />}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Detail-Panel für ausgewählten Tag */}
      {selected && (
        <div className="month-cal-detail">
          <h3 className="month-cal-detail-title">{selectedLabel}</h3>
          {!hasDetail && <p className="muted">Keine Einträge für diesen Tag.</p>}

          {selTasks.length > 0 && (
            <div className="month-cal-section">
              <span className="month-cal-section-label month-cal-section-label--task">
                Aufgaben
              </span>
              <ul className="calendar-list">
                {selTasks.map((task) => (
                  <li key={task.id} className="calendar-item calendar-item--task">
                    <strong>{task.title}</strong>
                    <span>
                      {usersById.get(task.assignedUserId)?.name} ·{' '}
                      {task.status === 'done' ? 'Erledigt' : 'Offen'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {selMeals.length > 0 && (
            <div className="month-cal-section">
              <span className="month-cal-section-label month-cal-section-label--meal">
                Mahlzeiten
              </span>
              <ul className="calendar-list">
                {selMeals.map((meal) => (
                  <li key={meal.id} className="calendar-item calendar-item--meal">
                    <strong>{meal.mealName}</strong>
                    <span>
                      {MEAL_LABELS[meal.mealType]} · kocht{' '}
                      {usersById.get(meal.assignedCookUserId)?.name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {selEvents.length > 0 && (
            <div className="month-cal-section">
              <span className="month-cal-section-label month-cal-section-label--event">
                Termine
              </span>
              <ul className="calendar-list">
                {selEvents.map((ev) => (
                  <li key={ev.id} className="calendar-item calendar-item--custom">
                    <strong>{ev.title}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Legende */}
      <div className="calendar-legend">
        <span className="legend-chip legend-chip--task">Aufgabe</span>
        <span className="legend-chip legend-chip--meal">Mahlzeit</span>
        <span className="legend-chip legend-chip--custom">Termin</span>
      </div>
    </section>
  )
}
