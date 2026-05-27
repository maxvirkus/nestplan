import type { HouseholdState, Task } from '../types/models'
import { addDays, toIsoDate } from '../utils/date'
import { getTaskPoints } from '../utils/fairness'

const now = new Date()
const today = toIsoDate(now)
const d = (offset: number) => toIsoDate(addDays(now, offset))

const users = [
  { id: 'u1', name: 'Max', color: '#1a8896' },
  { id: 'u2', name: 'Celina', color: '#e8613a' },
]

const household = {
  id: 'h1',
  name: 'Max & Celina',
  memberIds: ['u1', 'u2'],
}

function mk(
  id: string,
  title: string,
  cat: Task['category'],
  due: string,
  user: string,
  status: Task['status'],
  freq: Task['recurrence']['frequency'] = 'none',
  rotate = false,
): Task {
  return {
    id,
    householdId: 'h1',
    title,
    description: '',
    category: cat,
    estimatedEffortMinutes: 20,
    annoyanceFactor: 1.2,
    dueDate: due,
    recurrence: { frequency: freq, interval: 1 },
    assignedUserId: user,
    rotateAssignee: rotate,
    status,
    createdAt: d(-28),
  }
}

// Vergangene Aufgaben (erledigt) – letzte 3 Wochen
const pastTasks: Task[] = [
  // Woche 1 (vor 3 Wochen)
  mk('tp1', 'Küche reinigen', 'kitchen', d(-21), 'u1', 'done', 'weekly', true),
  mk('tp2', 'Wäsche waschen', 'laundry', d(-20), 'u2', 'done', 'weekly', true),
  mk('tp3', 'Badezimmer putzen', 'bathroom', d(-18), 'u1', 'done', 'weekly', true),
  mk('tp4', 'Wohnzimmer saugen', 'cleaning', d(-17), 'u2', 'done', 'weekly', true),
  mk('tp5', 'Biomüll rausbringen', 'trash', d(-15), 'u1', 'done', 'weekly', true),
  // Woche 2 (vor 2 Wochen)
  mk('tp6', 'Pflanzen gießen', 'plants', d(-14), 'u2', 'done'),
  mk('tp7', 'Küche reinigen', 'kitchen', d(-14), 'u2', 'done', 'weekly', true),
  mk('tp8', 'Wäsche waschen', 'laundry', d(-12), 'u1', 'done', 'weekly', true),
  mk('tp9', 'Badezimmer putzen', 'bathroom', d(-11), 'u2', 'done', 'weekly', true),
  mk('tp10', 'Wohnzimmer saugen', 'cleaning', d(-10), 'u1', 'done', 'weekly', true),
  mk('tp11', 'Restmüll rausbringen', 'trash', d(-10), 'u2', 'done'),
  // Woche 3 (letzte Woche)
  mk('tp12', 'Küche reinigen', 'kitchen', d(-7), 'u1', 'done', 'weekly', true),
  mk('tp13', 'Pflanzen gießen', 'plants', d(-7), 'u2', 'done'),
  mk('tp14', 'Wäsche waschen', 'laundry', d(-5), 'u2', 'done', 'weekly', true),
  mk('tp15', 'Badezimmer putzen', 'bathroom', d(-4), 'u1', 'done', 'weekly', true),
  mk('tp16', 'Biomüll rausbringen', 'trash', d(-1), 'u2', 'done'),
]

// Offene Aufgaben – diese + nächste Woche
const openTasks: Task[] = [
  // Diese Woche
  mk('t1', 'Küche reinigen', 'kitchen', d(0), 'u2', 'open', 'weekly', true),
  mk('t2', 'Pflanzen gießen', 'plants', d(0), 'u1', 'open'),
  mk('t3', 'Wäsche waschen', 'laundry', d(1), 'u1', 'open', 'weekly', true),
  mk('t4', 'Wohnzimmer saugen', 'cleaning', d(3), 'u2', 'open', 'weekly', true),
  mk('t5', 'Badezimmer putzen', 'bathroom', d(3), 'u1', 'open', 'weekly', true),
  mk('t6', 'Restmüll rausbringen', 'trash', d(4), 'u2', 'open'),
  mk('t7', 'Biomüll rausbringen', 'trash', d(6), 'u1', 'open'),
  // Nächste Woche
  mk('t8', 'Küche reinigen', 'kitchen', d(7), 'u1', 'open', 'weekly', true),
  mk('t9', 'Pflanzen gießen', 'plants', d(7), 'u2', 'open'),
  mk('t10', 'Wäsche waschen', 'laundry', d(8), 'u2', 'open', 'weekly', true),
  mk('t11', 'Wohnzimmer saugen', 'cleaning', d(11), 'u1', 'open', 'weekly', true),
  mk('t12', 'Badezimmer putzen', 'bathroom', d(11), 'u2', 'open', 'weekly', true),
  mk('t13', 'Restmüll rausbringen', 'trash', d(12), 'u1', 'open'),
]

const allTasks = [...pastTasks, ...openTasks]

const completions = pastTasks.map((task) => ({
  id: `c_${task.id}`,
  taskId: task.id,
  householdId: 'h1',
  completedByUserId: task.assignedUserId,
  completedAt: `${task.dueDate}T18:30:00.000Z`,
  completedForDate: task.dueDate,
  wasOnTime: true,
  pointsAwarded: getTaskPoints(task),
}))

const mealPlanEntries = [
  // Vergangene Mahlzeiten
  {
    id: 'mp1',
    householdId: 'h1',
    mealName: 'Linsencurry mit Naan',
    date: d(-14),
    mealType: 'dinner' as const,
    wishedByUserId: 'u1',
    assignedCookUserId: 'u2',
    notes: 'Gut zum Vorkochen',
  },
  {
    id: 'mp2',
    householdId: 'h1',
    mealName: 'Pasta Arrabiata',
    date: d(-12),
    mealType: 'dinner' as const,
    wishedByUserId: 'u2',
    assignedCookUserId: 'u1',
    notes: '',
  },
  {
    id: 'mp3',
    householdId: 'h1',
    mealName: 'Joghurt-Bowl',
    date: d(-7),
    mealType: 'breakfast' as const,
    wishedByUserId: 'u1',
    assignedCookUserId: 'u1',
    notes: 'Mit Honig und Beeren',
  },
  {
    id: 'mp4',
    householdId: 'h1',
    mealName: 'Gemüsesuppe',
    date: d(-5),
    mealType: 'lunch' as const,
    wishedByUserId: 'u2',
    assignedCookUserId: 'u2',
    notes: '',
  },
  // Diese Woche
  {
    id: 'm1',
    householdId: 'h1',
    mealName: 'Joghurt-Bowl',
    date: today,
    mealType: 'breakfast' as const,
    wishedByUserId: 'u2',
    assignedCookUserId: 'u1',
    notes: 'Mit Honig und Beeren',
  },
  {
    id: 'm2',
    householdId: 'h1',
    mealName: 'Kokos-Linsen-Curry',
    date: today,
    mealType: 'dinner' as const,
    wishedByUserId: 'u1',
    assignedCookUserId: 'u2',
    notes: 'Genug für Reste kochen',
  },
  {
    id: 'm3',
    householdId: 'h1',
    mealName: 'Gemüse-Fajitas',
    date: d(2),
    mealType: 'dinner' as const,
    wishedByUserId: 'u2',
    assignedCookUserId: 'u1',
    notes: 'Paprika zuerst aufbrauchen',
  },
  {
    id: 'm4',
    householdId: 'h1',
    mealName: 'Miso-Ramen',
    date: d(4),
    mealType: 'dinner' as const,
    wishedByUserId: 'u1',
    assignedCookUserId: 'u2',
    notes: 'Mit weich gekochten Eiern',
  },
  // Nächste Woche
  {
    id: 'm5',
    householdId: 'h1',
    mealName: 'Tomaten-Gnocchi',
    date: d(7),
    mealType: 'dinner' as const,
    wishedByUserId: 'u2',
    assignedCookUserId: 'u1',
    notes: 'Mit Spinat',
  },
]

export const mockHouseholdState: HouseholdState = {
  household,
  users,
  tasks: allTasks,
  assignments: [
    { id: 'a1', taskId: 't1', userId: 'u2', assignedAt: d(-7) },
    { id: 'a2', taskId: 't2', userId: 'u1', assignedAt: d(-7) },
  ],
  completions,
  thankYous: [
    {
      id: 'ty1',
      taskCompletionId: 'c_tp16',
      fromUserId: 'u1',
      toUserId: 'u2',
      message: 'Danke, dass du den Biomüll noch schnell rausgebracht hast!',
      createdAt: `${d(-1)}T20:15:00.000Z`,
    },
    {
      id: 'ty2',
      taskCompletionId: 'c_tp15',
      fromUserId: 'u2',
      toUserId: 'u1',
      message: 'Super, das Bad glänzt!',
      createdAt: `${d(-4)}T19:30:00.000Z`,
    },
  ],
  mealWishes: [
    {
      id: 'w1',
      householdId: 'h1',
      mealName: 'Miso-Ramen',
      wishedByUserId: 'u1',
      notes: 'Mit weich gekochten Eiern',
      createdAt: `${d(-1)}T10:00:00.000Z`,
    },
    {
      id: 'w2',
      householdId: 'h1',
      mealName: 'Tomaten-Gnocchi',
      wishedByUserId: 'u2',
      notes: 'Mit Spinat',
      createdAt: `${d(-2)}T11:20:00.000Z`,
    },
    {
      id: 'w3',
      householdId: 'h1',
      mealName: 'Shakshuka',
      wishedByUserId: 'u1',
      notes: '',
      createdAt: `${d(-3)}T08:00:00.000Z`,
    },
  ],
  mealPlanEntries,
  shoppingItems: [
    {
      id: 's1',
      householdId: 'h1',
      name: 'Joghurt',
      quantity: '1 Becher',
      category: 'milchprodukte',
      addedByUserId: 'u1',
      checked: false,
      createdAt: `${today}T08:00:00.000Z`,
    },
    {
      id: 's2',
      householdId: 'h1',
      name: 'Kokosmilch',
      quantity: '2 Dosen',
      category: 'vorrat',
      addedByUserId: 'u2',
      checked: false,
      relatedMealPlanEntryId: 'm2',
      createdAt: `${today}T09:00:00.000Z`,
    },
    {
      id: 's3',
      householdId: 'h1',
      name: 'Rote Linsen',
      quantity: '500 g',
      category: 'vorrat',
      addedByUserId: 'u2',
      checked: false,
      relatedMealPlanEntryId: 'm2',
      createdAt: `${today}T09:01:00.000Z`,
    },
    {
      id: 's4',
      householdId: 'h1',
      name: 'Toilettenpapier',
      quantity: '1 Pack',
      category: 'haushalt',
      addedByUserId: 'u1',
      checked: false,
      createdAt: `${d(-1)}T14:00:00.000Z`,
    },
    {
      id: 's5',
      householdId: 'h1',
      name: 'Spülmittel',
      quantity: '1 Flasche',
      category: 'haushalt',
      addedByUserId: 'u1',
      checked: true,
      createdAt: `${d(-2)}T15:00:00.000Z`,
    },
    {
      id: 's6',
      householdId: 'h1',
      name: 'Hafermilch',
      quantity: '2 Packungen',
      category: 'getränke',
      addedByUserId: 'u2',
      checked: true,
      createdAt: `${d(-2)}T16:00:00.000Z`,
    },
  ],
  calendarEvents: [
    {
      id: 'e1',
      householdId: 'h1',
      title: 'Miete überweisen',
      date: d(6),
      eventType: 'custom',
    },
    {
      id: 'e2',
      householdId: 'h1',
      title: 'Handwerker kommt',
      date: d(2),
      eventType: 'custom',
    },
  ],
  badges: [
    {
      id: 'b1',
      userId: 'u2',
      title: 'Leiser Held',
      description: '3 wiederkehrende Aufgaben pünktlich erledigt.',
      earnedAt: `${d(-1)}T19:00:00.000Z`,
    },
  ],
  streaks: [
    {
      id: 'st1',
      taskId: 'tp2',
      userId: 'u2',
      currentCount: 3,
      longestCount: 5,
      lastCompletedForDate: d(-5),
    },
  ],
}
