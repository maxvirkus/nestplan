import { useMemo, useState } from 'react'
import { Card } from '../../components/shared/Card'
import type { MealPlanEntry, ShoppingItem, User } from '../../types/models'

interface ShoppingListViewProps {
  usersById: Map<string, User>
  shoppingItems: ShoppingItem[]
  mealPlanEntries: MealPlanEntry[]
  onAddItem: (draft: {
    name: string
    quantity: string
    category: string
    relatedMealPlanEntryId?: string
  }) => void
  onToggleItem: (itemId: string) => void
  onAddMealIngredients: (mealPlanEntryId: string) => void
}

export const ShoppingListView = ({
  usersById,
  shoppingItems,
  mealPlanEntries,
  onAddItem,
  onToggleItem,
  onAddMealIngredients,
}: ShoppingListViewProps) => {
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [category, setCategory] = useState('produce')
  const [relatedMealPlanEntryId, setRelatedMealPlanEntryId] = useState('')

  const openItems = useMemo(() => shoppingItems.filter((item) => !item.checked), [shoppingItems])
  const completedItems = useMemo(
    () => shoppingItems.filter((item) => item.checked),
    [shoppingItems],
  )

  return (
    <section className="content-grid content-grid--two">
      <Card title="Gemeinsame Einkaufsliste" subtitle="Eine Liste für euch beide">
        <form
          className="form-grid"
          onSubmit={(event) => {
            event.preventDefault()
            if (!name.trim()) {
              return
            }
            onAddItem({
              name,
              quantity,
              category,
              relatedMealPlanEntryId: relatedMealPlanEntryId || undefined,
            })
            setName('')
            setQuantity('1')
            setRelatedMealPlanEntryId('')
          }}
        >
          <label>
            Artikel
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="z. B. Hafermilch"
              required
            />
          </label>
          <label>
            Menge
            <input
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder="z. B. 2 Pack"
            />
          </label>
          <label>
            Kategorie
            <input value={category} onChange={(event) => setCategory(event.target.value)} />
          </label>
          <label>
            Zugehörige Mahlzeit (optional)
            <select
              value={relatedMealPlanEntryId}
              onChange={(event) => setRelatedMealPlanEntryId(event.target.value)}
            >
              <option value="">keine</option>
              {mealPlanEntries.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.mealName}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn btn-primary">
            Artikel hinzufügen
          </button>
        </form>

        <div className="stack-groups">
          <section>
            <h3>Noch kaufen</h3>
            {openItems.length === 0 ? (
              <p className="muted">Alles gekauft.</p>
            ) : (
              <ul className="list">
                {openItems.map((item) => (
                  <li key={item.id} className="list-row">
                    <label className="check-label">
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => onToggleItem(item.id)}
                      />
                      <span>
                        {item.name}
                        {item.quantity ? ` (${item.quantity})` : ''}
                      </span>
                    </label>
                    <span className="muted">{usersById.get(item.addedByUserId)?.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {completedItems.length > 0 ? (
            <section>
              <h3>Erledigt</h3>
              <ul className="list">
                {completedItems.map((item) => (
                  <li key={item.id} className="list-row list-row--completed">
                    <label className="check-label">
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => onToggleItem(item.id)}
                      />
                      <span>
                        {item.name}
                        {item.quantity ? ` (${item.quantity})` : ''}
                      </span>
                    </label>
                    <span className="muted">{usersById.get(item.addedByUserId)?.name}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </Card>

      <Card title="Zutaten aus Mahlzeiten" subtitle="Schnell aus dem Wochenplan übernehmen">
        <ul className="list">
          {mealPlanEntries.map((entry) => (
            <li key={entry.id} className="list-row list-row--stacked">
              <strong>{entry.mealName}</strong>
              <p className="muted">Kocht: {usersById.get(entry.assignedCookUserId)?.name}</p>
              <button className="btn" onClick={() => onAddMealIngredients(entry.id)}>
                Zutaten hinzufügen
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  )
}
