import { useMemo, useState } from 'react'
import { mockHouseholdState } from '../../data/mockHousehold'
import type {
  HouseholdState,
  MealType,
  ShoppingItem,
  Task,
  TaskCategory,
  TaskCompletion,
  TaskStatus,
  ThankYou,
} from '../../types/models'
import { addDays, fromIsoDate, getWeekDates, toIsoDate } from '../../utils/date'
import {
  calculateWeeklyFairness,
  getBalancedFairnessMessage,
  getTaskPoints,
} from '../../utils/fairness'

type TaskDraft = {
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
}

type MealWishDraft = {
  mealName: string
  notes: string
}

type MealPlanDraft = {
  mealName: string
  date: string
  mealType: MealType
  assignedCookUserId: string
  wishedByUserId?: string
  notes: string
}

type ShoppingDraft = {
  name: string
  quantity: string
  category: string
  relatedMealPlanEntryId?: string
}

const mealIngredientTemplates: Record<string, Array<{ name: string; quantity: string; category: string }>> = {
  'coconut lentil curry': [
    { name: 'Kokosmilch', quantity: '2 Dosen', category: 'vorrat' },
    { name: 'Rote Linsen', quantity: '500 g', category: 'vorrat' },
    { name: 'Spinat', quantity: '200 g', category: 'gemuese' },
  ],
  'sheet-pan fajitas': [
    { name: 'Paprika', quantity: '4', category: 'gemuese' },
    { name: 'Zwiebel', quantity: '2', category: 'gemuese' },
    { name: 'Tortillas', quantity: '1 Packung', category: 'backwaren' },
  ],
  'miso ramen': [
    { name: 'Ramen-Nudeln', quantity: '2 Packungen', category: 'vorrat' },
    { name: 'Miso-Paste', quantity: '1 Glas', category: 'vorrat' },
    { name: 'Eier', quantity: '6', category: 'milchprodukte' },
  ],
}

const getRecurrenceDays = (task: Task) => {
  if (task.recurrence.frequency === 'daily') {
    return Math.max(1, task.recurrence.interval)
  }
  if (task.recurrence.frequency === 'weekly') {
    return Math.max(1, task.recurrence.interval) * 7
  }
  return 0
}

const createId = (prefix: string) => `${prefix}_${crypto.randomUUID().slice(0, 8)}`

export const useHouseholdApp = () => {
  const [state, setState] = useState<HouseholdState>(mockHouseholdState)
  const [activeUserId, setActiveUserId] = useState(state.users[0]?.id ?? '')
  const [view, setView] = useState<'dashboard' | 'chores' | 'meals' | 'shopping' | 'calendar'>(
    'dashboard',
  )

  const usersById = useMemo(
    () => new Map(state.users.map((user) => [user.id, user])),
    [state.users],
  )

  const today = toIsoDate(new Date())
  const weekDates = getWeekDates(new Date())

  const fairness = useMemo(
    () => calculateWeeklyFairness(state.users, state.completions),
    [state.users, state.completions],
  )

  const fairnessMessage = useMemo(
    () => getBalancedFairnessMessage(state.users, fairness),
    [state.users, fairness],
  )

  const todayTasks = useMemo(
    () =>
      state.tasks
        .filter((task) => task.status === 'open' && task.dueDate === today)
        .sort((a, b) => a.title.localeCompare(b.title)),
    [state.tasks, today],
  )

  const upcomingTasks = useMemo(
    () =>
      state.tasks
        .filter((task) => task.status === 'open' && weekDates.includes(task.dueDate))
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [state.tasks, weekDates],
  )

  const todayMeals = useMemo(
    () => state.mealPlanEntries.filter((entry) => entry.date === today),
    [state.mealPlanEntries, today],
  )

  const openShoppingItems = useMemo(
    () => state.shoppingItems.filter((item) => !item.checked),
    [state.shoppingItems],
  )

  const recentThankYous = useMemo(
    () => [...state.thankYous].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    [state.thankYous],
  )

  const addTask = (draft: TaskDraft) => {
    setState((previous) => {
      const task: Task = {
        id: createId('task'),
        householdId: previous.household.id,
        title: draft.title.trim(),
        description: draft.description.trim(),
        category: draft.category,
        estimatedEffortMinutes: draft.estimatedEffortMinutes,
        annoyanceFactor: draft.annoyanceFactor,
        dueDate: draft.dueDate,
        recurrence: {
          frequency: draft.recurrenceFrequency,
          interval: Math.max(1, draft.recurrenceInterval),
        },
        assignedUserId: draft.assignedUserId,
        rotateAssignee: draft.rotateAssignee,
        status: 'open',
        createdAt: new Date().toISOString(),
      }

      return {
        ...previous,
        tasks: [task, ...previous.tasks],
        assignments: [
          {
            id: createId('assignment'),
            taskId: task.id,
            userId: task.assignedUserId,
            assignedAt: new Date().toISOString(),
          },
          ...previous.assignments,
        ],
      }
    })
  }

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    setState((previous) => ({
      ...previous,
      tasks: previous.tasks.map((task) => (task.id === taskId ? { ...task, status } : task)),
    }))
  }

  const completeTask = (taskId: string) => {
    setState((previous) => {
      const task = previous.tasks.find((entry) => entry.id === taskId)
      if (!task) {
        return previous
      }

      const completedForDate = task.dueDate
      const completedAt = new Date().toISOString()
      const wasOnTime = toIsoDate(new Date(completedAt)) <= task.dueDate
      const pointsAwarded = getTaskPoints(task)

      const completion: TaskCompletion = {
        id: createId('completion'),
        taskId: task.id,
        householdId: previous.household.id,
        completedByUserId: activeUserId,
        completedAt,
        completedForDate,
        wasOnTime,
        pointsAwarded,
      }

      const nextTasks = previous.tasks.map((entry) => {
        if (entry.id !== taskId) {
          return entry
        }

        if (entry.recurrence.frequency === 'none') {
          return { ...entry, status: 'done' as const }
        }

        const recurrenceDays = getRecurrenceDays(entry)
        const nextDueDate = toIsoDate(addDays(fromIsoDate(entry.dueDate), recurrenceDays))

        let nextAssignedUserId = entry.assignedUserId
        if (entry.rotateAssignee) {
          const assigneeIndex = previous.users.findIndex((user) => user.id === entry.assignedUserId)
          if (assigneeIndex >= 0) {
            const nextIndex = (assigneeIndex + 1) % previous.users.length
            nextAssignedUserId = previous.users[nextIndex].id
          }
        }

        return {
          ...entry,
          dueDate: nextDueDate,
          assignedUserId: nextAssignedUserId,
          status: 'open' as const,
        }
      })

      let nextAssignments = previous.assignments
      const updatedTask = nextTasks.find((entry) => entry.id === taskId)
      if (updatedTask && updatedTask.assignedUserId !== task.assignedUserId) {
        nextAssignments = [
          {
            id: createId('assignment'),
            taskId: updatedTask.id,
            userId: updatedTask.assignedUserId,
            assignedAt: completedAt,
          },
          ...previous.assignments,
        ]
      }

      let nextStreaks = previous.streaks
      let nextBadges = previous.badges
      if (task.recurrence.frequency !== 'none') {
        const streakIndex = previous.streaks.findIndex(
          (streak) => streak.taskId === task.id && streak.userId === activeUserId,
        )

        const previousStreak =
          streakIndex >= 0
            ? previous.streaks[streakIndex]
            : {
                id: createId('streak'),
                taskId: task.id,
                userId: activeUserId,
                currentCount: 0,
                longestCount: 0,
                lastCompletedForDate: undefined,
              }

        let nextCount = previousStreak.currentCount
        if (wasOnTime) {
          const recurrenceDays = getRecurrenceDays(task)
          const expectedPreviousDate = toIsoDate(
            addDays(fromIsoDate(completedForDate), -recurrenceDays),
          )
          const extendsStreak = previousStreak.lastCompletedForDate === expectedPreviousDate
          nextCount = extendsStreak ? previousStreak.currentCount + 1 : 1
        } else {
          nextCount = 0
        }

        const nextStreak = {
          ...previousStreak,
          currentCount: nextCount,
          longestCount: Math.max(previousStreak.longestCount, nextCount),
          lastCompletedForDate: completedForDate,
        }

        if (streakIndex >= 0) {
          nextStreaks = previous.streaks.map((streak, index) =>
            index === streakIndex ? nextStreak : streak,
          )
        } else {
          nextStreaks = [nextStreak, ...previous.streaks]
        }

        if (nextCount > 0 && nextCount % 3 === 0) {
          const alreadyAwarded = previous.badges.some(
            (badge) =>
              badge.userId === activeUserId && badge.title === `Serie ${nextCount}`,
          )
          if (!alreadyAwarded) {
            nextBadges = [
              {
                id: createId('badge'),
                userId: activeUserId,
                title: `Serie ${nextCount}`,
                description: `${task.title} ${nextCount} Mal hintereinander puenktlich erledigt.`,
                earnedAt: completedAt,
              },
              ...previous.badges,
            ]
          }
        }
      }

      return {
        ...previous,
        tasks: nextTasks,
        completions: [completion, ...previous.completions],
        assignments: nextAssignments,
        streaks: nextStreaks,
        badges: nextBadges,
      }
    })
  }

  const sendThankYou = (taskCompletionId: string, message?: string) => {
    setState((previous) => {
      const completion = previous.completions.find((entry) => entry.id === taskCompletionId)
      if (!completion || completion.completedByUserId === activeUserId) {
        return previous
      }

      const alreadyExists = previous.thankYous.some(
        (entry) =>
          entry.taskCompletionId === taskCompletionId &&
          entry.fromUserId === activeUserId,
      )
      if (alreadyExists) {
        return previous
      }

      const thankYou: ThankYou = {
        id: createId('thankyou'),
        taskCompletionId,
        fromUserId: activeUserId,
        toUserId: completion.completedByUserId,
        message: (message ?? 'Danke, dass du das uebernommen hast.').trim(),
        createdAt: new Date().toISOString(),
      }

      return {
        ...previous,
        thankYous: [thankYou, ...previous.thankYous],
      }
    })
  }

  const addMealWish = (draft: MealWishDraft) => {
    setState((previous) => ({
      ...previous,
      mealWishes: [
        {
          id: createId('wish'),
          householdId: previous.household.id,
          mealName: draft.mealName.trim(),
          wishedByUserId: activeUserId,
          notes: draft.notes.trim(),
          createdAt: new Date().toISOString(),
        },
        ...previous.mealWishes,
      ],
    }))
  }

  const addMealPlanEntry = (draft: MealPlanDraft) => {
    setState((previous) => ({
      ...previous,
      mealPlanEntries: [
        {
          id: createId('mealplan'),
          householdId: previous.household.id,
          mealName: draft.mealName.trim(),
          date: draft.date,
          mealType: draft.mealType,
          assignedCookUserId: draft.assignedCookUserId,
          wishedByUserId: draft.wishedByUserId,
          notes: draft.notes.trim(),
        },
        ...previous.mealPlanEntries,
      ],
    }))
  }

  const addShoppingItem = (draft: ShoppingDraft) => {
    setState((previous) => ({
      ...previous,
      shoppingItems: [
        {
          id: createId('shop'),
          householdId: previous.household.id,
          name: draft.name.trim(),
          quantity: draft.quantity.trim(),
          category: draft.category.trim(),
          addedByUserId: activeUserId,
          checked: false,
          relatedMealPlanEntryId: draft.relatedMealPlanEntryId,
          createdAt: new Date().toISOString(),
        },
        ...previous.shoppingItems,
      ],
    }))
  }

  const toggleShoppingItem = (itemId: string) => {
    setState((previous) => ({
      ...previous,
      shoppingItems: previous.shoppingItems.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item,
      ),
    }))
  }

  const addMealIngredientsToShopping = (mealPlanEntryId: string) => {
    setState((previous) => {
      const entry = previous.mealPlanEntries.find((item) => item.id === mealPlanEntryId)
      if (!entry) {
        return previous
      }

      const ingredients = mealIngredientTemplates[entry.mealName.toLowerCase()]
      if (!ingredients || ingredients.length === 0) {
        return previous
      }

      const additions: ShoppingItem[] = ingredients.map((ingredient) => ({
        id: createId('shop'),
        householdId: previous.household.id,
        name: ingredient.name,
        quantity: ingredient.quantity,
        category: ingredient.category,
        addedByUserId: activeUserId,
        checked: false,
        relatedMealPlanEntryId: entry.id,
        createdAt: new Date().toISOString(),
      }))

      return {
        ...previous,
        shoppingItems: [...additions, ...previous.shoppingItems],
      }
    })
  }

  return {
    state,
    activeUserId,
    setActiveUserId,
    usersById,
    view,
    setView,
    today,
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
  }
}
