import type { FormEvent } from 'react'
import { useMemo, useState } from 'react'
import { BadgePill } from '../../components/shared/BadgePill'
import { Card } from '../../components/shared/Card'
import type { Task, TaskCategory, TaskCompletion, User } from '../../types/models'
import { addDays, formatShortDate, toIsoDate } from '../../utils/date'

interface ChorePlannerViewProps {
  activeUserId: string
  users: User[]
  usersById: Map<string, User>
  tasks: Task[]
  completions: TaskCompletion[]
  thankYouCompletionIds: Set<string>
  onAddTask: (draft: {
    title: string
    description: string
    category: TaskCategory
    estimatedEffortMinutes: number
    annoyanceFactor: number
    dueDate: string
    recurrenceFrequency: 'none' | 'daily' | 'weekly'
    recurrenceInterval: number
    assignedUserId: string
    rotateAssignee: boolean
  }) => void
  onCompleteTask: (taskId: string) => void
  onUpdateStatus: (taskId: string, status: 'skipped' | 'postponed') => void
  onThank: (taskCompletionId: string) => void
}

const categories: TaskCategory[] = [
  'cleaning',
  'laundry',
  'trash',
  'plants',
  'kitchen',
  'bathroom',
  'other',
]

const categoryLabels: Record<TaskCategory, string> = {
  cleaning: 'Putzen',
  laundry: 'Wäsche',
  trash: 'Müll',
  plants: 'Pflanzen',
  kitchen: 'Küche',
  bathroom: 'Bad',
  other: 'Sonstiges',
}

const recurrenceLabels = {
  none: 'Einmalig',
  daily: 'täglich',
  weekly: 'wöchentlich',
} as const

export const ChorePlannerView = ({
  activeUserId,
  users,
  usersById,
  tasks,
  completions,
  thankYouCompletionIds,
  onAddTask,
  onCompleteTask,
  onUpdateStatus,
  onThank,
}: ChorePlannerViewProps) => {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<TaskCategory>('kitchen')
  const [assignMode, setAssignMode] = useState(users[0]?.id ?? '')
  const [dueDate, setDueDate] = useState(() => toIsoDate(addDays(new Date(), 7)))
  const [recurrenceFrequency, setRecurrenceFrequency] = useState<'none' | 'daily' | 'weekly'>('weekly')
  const [showOnlyMine, setShowOnlyMine] = useState(false)
  const [filterCategory, setFilterCategory] = useState<'all' | TaskCategory>('all')

  const openTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.status === 'open')
        .filter((task) => (showOnlyMine ? task.assignedUserId === activeUserId : true))
        .filter((task) => (filterCategory === 'all' ? true : task.category === filterCategory))
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [tasks, showOnlyMine, activeUserId, filterCategory],
  )

  const recentCompletions = useMemo(
    () => [...completions].sort((a, b) => b.completedAt.localeCompare(a.completedAt)).slice(0, 6),
    [completions],
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim()) return

    const isRotate = assignMode === 'rotate'
    onAddTask({
      title,
      description: '',
      category,
      estimatedEffortMinutes: 20,
      annoyanceFactor: 1.2,
      dueDate,
      recurrenceFrequency,
      recurrenceInterval: 1,
      assignedUserId: isRotate ? (users[0]?.id ?? '') : assignMode,
      rotateAssignee: isRotate,
    })
    setTitle('')
  }

  return (
    <section className="content-grid content-grid--two">
      <Card title="Aufgabe anlegen" subtitle="Einfach, schnell, fertig">
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Was muss gemacht werden?
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="z. B. Küche wischen"
              required
            />
          </label>

          <div className="form-field">
            <span className="form-field-label">Kategorie</span>
            <div className="segmented-control">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`segmented-option${category === cat ? ' segmented-option--active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {categoryLabels[cat]}
                </button>
              ))}
            </div>
          </div>

          <div className="form-field">
            <span className="form-field-label">Zuständig</span>
            <div className="segmented-control">
              {users.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  className={`segmented-option${assignMode === user.id ? ' segmented-option--active' : ''}`}
                  onClick={() => setAssignMode(user.id)}
                >
                  {user.name}
                </button>
              ))}
              <button
                type="button"
                className={`segmented-option${assignMode === 'rotate' ? ' segmented-option--active' : ''}`}
                onClick={() => setAssignMode('rotate')}
              >
                Abwechselnd
              </button>
            </div>
          </div>

          <label>
            Fällig am
            <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
          </label>

          <div className="form-field">
            <span className="form-field-label">Wiederholung</span>
            <div className="segmented-control">
              {(['none', 'weekly', 'daily'] as const).map((freq) => (
                <button
                  key={freq}
                  type="button"
                  className={`segmented-option${recurrenceFrequency === freq ? ' segmented-option--active' : ''}`}
                  onClick={() => setRecurrenceFrequency(freq)}
                >
                  {recurrenceLabels[freq]}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary">
            Aufgabe speichern
          </button>
        </form>
      </Card>

      <Card title="Offene Aufgaben" subtitle="Planen und abschließen">
        <div className="toolbar-row">
          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={showOnlyMine}
              onChange={(event) => setShowOnlyMine(event.target.checked)}
            />
            Nur meine Aufgaben
          </label>
          <label>
            Kategorie filtern
            <select
              value={filterCategory}
              onChange={(event) => setFilterCategory(event.target.value as 'all' | TaskCategory)}
            >
              <option value="all">Alle</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {categoryLabels[item]}
                </option>
              ))}
            </select>
          </label>
        </div>

        {openTasks.length === 0 ? (
          <p className="muted">Aktuell ist alles erledigt.</p>
        ) : (
          <ul className="list">
            {openTasks.map((task) => (
              <li key={task.id} className="list-row list-row--stacked">
                <div className="task-headline">
                  <strong>{task.title}</strong>
                  <BadgePill label={categoryLabels[task.category]} />
                </div>
                <p className="muted">Fällig: {formatShortDate(task.dueDate)}</p>
                <p className="muted">
                  Zugewiesen an {usersById.get(task.assignedUserId)?.name} ·{' '}
                  {task.recurrence.frequency === 'none'
                    ? 'einmalig'
                    : recurrenceLabels[task.recurrence.frequency]}
                </p>
                <div className="inline-actions">
                  <button className="btn btn-primary" onClick={() => onCompleteTask(task.id)}>
                    Erledigt
                  </button>
                  <button className="btn" onClick={() => onUpdateStatus(task.id, 'postponed')}>
                    Verschieben
                  </button>
                  <button className="btn" onClick={() => onUpdateStatus(task.id, 'skipped')}>
                    Überspringen
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Erledigungen" subtitle="Nachvollziehen und Danke sagen">
        {recentCompletions.length === 0 ? (
          <p className="muted">Noch keine erledigten Aufgaben.</p>
        ) : (
          <ul className="list">
            {recentCompletions.map((completion) => {
              const completedBy = usersById.get(completion.completedByUserId)
              const canThank =
                completion.completedByUserId !== activeUserId &&
                !thankYouCompletionIds.has(completion.id)

              return (
                <li key={completion.id} className="list-row list-row--stacked">
                  <strong>
                    {completedBy?.name} hat am {formatShortDate(completion.completedForDate)} eine Aufgabe erledigt
                  </strong>
                  <p className="muted">
                    {completion.pointsAwarded.toFixed(0)} Punkte · {completion.wasOnTime ? 'pünktlich' : 'verspätet'}
                  </p>
                  {canThank ? (
                    <button className="btn" onClick={() => onThank(completion.id)}>
                      Danke sagen
                    </button>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </section>
  )
}
