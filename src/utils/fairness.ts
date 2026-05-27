import type { Task, TaskCompletion, User } from '../types/models'
import { isDateInCurrentWeek } from './date'

export interface FairnessBreakdown {
  userId: string
  points: number
  percentage: number
}

export const getTaskPoints = (task: Task) =>
  task.estimatedEffortMinutes * task.annoyanceFactor

export const calculateWeeklyFairness = (
  users: User[],
  completions: TaskCompletion[],
): FairnessBreakdown[] => {
  const pointsByUser = new Map<string, number>()
  for (const user of users) {
    pointsByUser.set(user.id, 0)
  }

  for (const completion of completions) {
    if (!isDateInCurrentWeek(completion.completedForDate)) {
      continue
    }
    pointsByUser.set(
      completion.completedByUserId,
      (pointsByUser.get(completion.completedByUserId) ?? 0) + completion.pointsAwarded,
    )
  }

  const totalPoints = Array.from(pointsByUser.values()).reduce(
    (sum, value) => sum + value,
    0,
  )

  return users.map((user) => {
    const points = pointsByUser.get(user.id) ?? 0
    const percentage = totalPoints === 0 ? 50 : Math.round((points / totalPoints) * 100)
    return {
      userId: user.id,
      points,
      percentage,
    }
  })
}

export const getBalancedFairnessMessage = (
  users: User[],
  fairness: FairnessBreakdown[],
) => {
  if (users.length < 2 || fairness.length < 2) {
    return 'Diese Woche läuft entspannt.'
  }

  const first = fairness[0]
  const second = fairness[1]
  return `Diese Woche wirkt ausgeglichen: ${users[0].name} ${first.percentage}% / ${users[1].name} ${second.percentage}%.`
}
