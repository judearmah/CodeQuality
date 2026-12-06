let nextId = 4
let nextUserId = 1

export const users = []

export const notes = [
  {
    id: 1,
    title: 'Plan the week',
    body: 'Lectures Monday to Thursday, coding practice every evening, and a long study block on Saturday morning.',
    pinned: true,
    category: 'general',
  },
  {
    id: 2,
    title: 'Express routes',
    body: 'Remember GET, POST, PATCH, and DELETE status codes: 200, 201, 204, 400, and 404.',
    pinned: true,
    category: 'study',
  },
  {
    id: 3,
    title: 'Workout schedule',
    body: 'Three strength sessions this week and a short walk on rest days.',
    pinned: false,
    category: 'personal',
  },
]

export function getNextId() {
  return nextId++
}

export function getNextUserId() {
  return nextUserId++
}
