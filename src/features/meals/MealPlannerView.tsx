import { useMemo, useState } from 'react'
import { Card } from '../../components/shared/Card'
import type { MealPlanEntry, MealType, User } from '../../types/models'
import { formatShortDate } from '../../utils/date'

const mealTypeLabels: Record<MealType, string> = {
  breakfast: 'Frühstück',
  lunch: 'Mittagessen',
  dinner: 'Abendessen',
}

interface MealPlannerViewProps {
  users: User[]
  usersById: Map<string, User>
  weekDates: string[]
  mealWishes: Array<{
    id: string
    mealName: string
    notes: string
    wishedByUserId: string
  }>
  mealPlanEntries: MealPlanEntry[]
  onAddWish: (draft: { mealName: string; notes: string }) => void
  onAddMealPlan: (draft: {
    mealName: string
    date: string
    mealType: MealType
    assignedCookUserId: string
    wishedByUserId?: string
    notes: string
  }) => void
}

export const MealPlannerView = ({
  users,
  usersById,
  weekDates,
  mealWishes,
  mealPlanEntries,
  onAddWish,
  onAddMealPlan,
}: MealPlannerViewProps) => {
  const [wishMealName, setWishMealName] = useState('')
  const [wishNotes, setWishNotes] = useState('')

  const [mealName, setMealName] = useState('')
  const [date, setDate] = useState(weekDates[0])
  const [mealType, setMealType] = useState<MealType>('dinner')
  const [assignedCookUserId, setAssignedCookUserId] = useState(users[0]?.id ?? '')
  const [wishedByUserId, setWishedByUserId] = useState('')
  const [notes, setNotes] = useState('')

  const weeklyEntries = useMemo(
    () =>
      mealPlanEntries
        .filter((entry) => weekDates.includes(entry.date))
        .sort((a, b) => `${a.date}_${a.mealType}`.localeCompare(`${b.date}_${b.mealType}`)),
    [mealPlanEntries, weekDates],
  )

  const entriesByDate = useMemo(
    () =>
      weekDates.map((day) => ({
        day,
        entries: weeklyEntries.filter((entry) => entry.date === day),
      })),
    [weeklyEntries, weekDates],
  )

  return (
    <section className="content-grid content-grid--two">
      <Card title="Essenswünsche" subtitle="Ideen sammeln">
        <form
          className="form-grid"
          onSubmit={(event) => {
            event.preventDefault()
            if (!wishMealName.trim()) {
              return
            }
            onAddWish({ mealName: wishMealName, notes: wishNotes })
            setWishMealName('')
            setWishNotes('')
          }}
        >
          <label>
            Name der Mahlzeit
            <input
              value={wishMealName}
              onChange={(event) => setWishMealName(event.target.value)}
              placeholder="z. B. Gnocchi mit Spinat"
              required
            />
          </label>
          <label>
            Notizen
            <input value={wishNotes} onChange={(event) => setWishNotes(event.target.value)} />
          </label>
          <button type="submit" className="btn btn-primary">
            Wunsch speichern
          </button>
        </form>

        <ul className="list">
          {mealWishes.slice(0, 6).map((wish) => (
            <li key={wish.id} className="list-row list-row--stacked">
              <strong>{wish.mealName}</strong>
              <p className="muted">von {usersById.get(wish.wishedByUserId)?.name}</p>
              {wish.notes ? <p className="muted">{wish.notes}</p> : null}
              <button
                className="btn"
                onClick={() => {
                  setMealName(wish.mealName)
                  setWishedByUserId(wish.wishedByUserId)
                  setNotes(wish.notes)
                }}
              >
                In Plan übernehmen
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Wochenplan Essen" subtitle="Frühstück, Mittag und Abend planen">
        <form
          className="form-grid"
          onSubmit={(event) => {
            event.preventDefault()
            if (!mealName.trim() || !assignedCookUserId) {
              return
            }

            onAddMealPlan({
              mealName,
              date,
              mealType,
              assignedCookUserId,
              wishedByUserId: wishedByUserId || undefined,
              notes,
            })

            setMealName('')
            setNotes('')
          }}
        >
          <label>
            Name der Mahlzeit
            <input
              value={mealName}
              onChange={(event) => setMealName(event.target.value)}
              placeholder="z. B. Linsencurry"
              required
            />
          </label>
          <label>
            Datum
            <select value={date} onChange={(event) => setDate(event.target.value)}>
              {weekDates.map((day) => (
                <option key={day} value={day}>
                  {formatShortDate(day)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Mahlzeit-Typ
            <select value={mealType} onChange={(event) => setMealType(event.target.value as MealType)}>
              <option value="breakfast">Frühstück</option>
              <option value="lunch">Mittagessen</option>
              <option value="dinner">Abendessen</option>
            </select>
          </label>
          <label>
            Koch/Köchin
            <select
              value={assignedCookUserId}
              onChange={(event) => setAssignedCookUserId(event.target.value)}
            >
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Gewünscht von
            <select value={wishedByUserId} onChange={(event) => setWishedByUserId(event.target.value)}>
              <option value="">keiner</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Notizen
            <input value={notes} onChange={(event) => setNotes(event.target.value)} />
          </label>
          <button type="submit" className="btn btn-primary">
            In Wochenplan uebernehmen
          </button>
        </form>

        <div className="day-groups">
          {entriesByDate.map(({ day, entries }) => (
            <section key={day} className="day-group">
              <h3>{formatShortDate(day)}</h3>
              {entries.length === 0 ? (
                <p className="muted">Noch nichts geplant.</p>
              ) : (
                <ul className="list">
                  {entries.map((entry) => (
                    <li key={entry.id} className="list-row list-row--stacked">
                      <strong>
                        {entry.mealName} · {mealTypeLabels[entry.mealType]}
                      </strong>
                      <p className="muted">
                        kocht: {usersById.get(entry.assignedCookUserId)?.name}
                      </p>
                      {entry.notes ? <p className="muted">{entry.notes}</p> : null}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </Card>
    </section>
  )
}
