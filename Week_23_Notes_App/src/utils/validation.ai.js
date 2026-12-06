import { CATEGORIES } from './categories.js'

const VALID_CATEGORY_VALUES = new Set(CATEGORIES.map((category) => category.value))
const TITLE_MIN = 3
const TITLE_MAX = 80
const BODY_MAX = 500

function readText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

// Rebuilt validator: guards odd/non-string inputs and enforces max lengths from NoteForm.
export function validateNoteAI(values) {
  const safeValues = values && typeof values === 'object' ? values : {}
  const errors = {}

  const title = readText(safeValues.title)
  if (title === '') {
    errors.title = 'Enter a title.'
  } else if (title.length < TITLE_MIN) {
    errors.title = 'The title needs at least 3 characters.'
  } else if (title.length > TITLE_MAX) {
    errors.title = `The title must be ${TITLE_MAX} characters or fewer.`
  }

  const body = readText(safeValues.body)
  if (body === '') {
    errors.body = 'Write something in the note.'
  } else if (body.length > BODY_MAX) {
    errors.body = `The note must be ${BODY_MAX} characters or fewer.`
  }

  const category = typeof safeValues.category === 'string' ? safeValues.category : ''
  if (!VALID_CATEGORY_VALUES.has(category)) {
    errors.category = 'Choose a category.'
  }

  return errors
}
