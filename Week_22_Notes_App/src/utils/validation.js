import { CATEGORIES } from './categories.js'

// A plain function: it takes the form's values and returns an object of error messages
// keyed by field name. An empty object means the form is valid.
export function validateNote(values) {
  const errors = {}

  const title = values.title.trim()
  if (title === '') errors.title = 'Enter a title.'
  else if (title.length < 3) errors.title = 'The title needs at least 3 characters.'

  if (values.body.trim() === '') errors.body = 'Write something in the note.'

  if (!CATEGORIES.some((category) => category.value === values.category)) {
    errors.category = 'Choose a category.'
  }

  return errors
}
