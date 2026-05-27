export type TaskCategory =
  | 'cleaning'
  | 'laundry'
  | 'trash'
  | 'plants'
  | 'kitchen'
  | 'bathroom'
  | 'other'

export type TaskStatus = 'open' | 'done' | 'skipped' | 'postponed'

export type RecurrenceFrequency = 'none' | 'daily' | 'weekly'

export interface RecurrenceRule {
  frequency: RecurrenceFrequency
  interval: number
}

export interface User {
  id: string
  name: string
  color: string
}

export interface Household {
  id: string
  name: string
  memberIds: string[]
}

export interface Task {
  id: string
  householdId: string
  title: string
  description: string
  category: TaskCategory
  estimatedEffortMinutes: number
  annoyanceFactor: number
  dueDate: string
  recurrence: RecurrenceRule
  assignedUserId: string
  rotateAssignee: boolean
  status: TaskStatus
  createdAt: string
}

export interface TaskAssignment {
  id: string
  taskId: string
  userId: string
  assignedAt: string
}

export interface TaskCompletion {
  id: string
  taskId: string
  householdId: string
  completedByUserId: string
  completedAt: string
  completedForDate: string
  wasOnTime: boolean
  pointsAwarded: number
}

export interface ThankYou {
  id: string
  taskCompletionId: string
  fromUserId: string
  toUserId: string
  message: string
  createdAt: string
}

export type MealType = 'breakfast' | 'lunch' | 'dinner'

export interface MealWish {
  id: string
  householdId: string
  mealName: string
  wishedByUserId: string
  notes: string
  createdAt: string
}

export interface MealPlanEntry {
  id: string
  householdId: string
  mealName: string
  date: string
  mealType: MealType
  wishedByUserId?: string
  assignedCookUserId: string
  notes: string
}

export interface ShoppingItem {
  id: string
  householdId: string
  name: string
  quantity: string
  category: string
  addedByUserId: string
  checked: boolean
  relatedMealPlanEntryId?: string
  createdAt: string
}

export interface CalendarEvent {
  id: string
  householdId: string
  title: string
  date: string
  eventType: 'task' | 'meal' | 'custom'
  relatedTaskId?: string
  relatedMealPlanEntryId?: string
}

export interface Badge {
  id: string
  userId: string
  title: string
  description: string
  earnedAt: string
}

export interface Streak {
  id: string
  taskId: string
  userId: string
  currentCount: number
  longestCount: number
  lastCompletedForDate?: string
}

export interface HouseholdState {
  household: Household
  users: User[]
  tasks: Task[]
  assignments: TaskAssignment[]
  completions: TaskCompletion[]
  thankYous: ThankYou[]
  mealWishes: MealWish[]
  mealPlanEntries: MealPlanEntry[]
  shoppingItems: ShoppingItem[]
  calendarEvents: CalendarEvent[]
  badges: Badge[]
  streaks: Streak[]
}
