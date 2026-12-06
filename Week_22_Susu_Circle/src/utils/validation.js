import { isValidDate, todayISO } from './dates.js'

export const FREQUENCIES = ['weekly', 'monthly']
const MAX_AMOUNT = 1000000

// Each validate function is plain: it takes the form's values and returns an object of
// error messages keyed by field name. An empty object means the form is valid.

function checkAmount(value) {
  const text = String(value).trim()
  if (text === '') return 'Enter the amount.'
  const amount = Number(text)
  if (!Number.isFinite(amount)) return 'Enter a valid number.'
  if (amount <= 0) return 'The amount must be greater than 0.'
  if (amount > MAX_AMOUNT) return 'That amount looks too large.'
  return ''
}

export function validateGroup(values) {
  const errors = {}

  const name = values.name.trim()
  if (name === '') errors.name = 'Enter a name for the group.'
  else if (name.length < 2) errors.name = 'The name needs at least 2 characters.'
  else if (name.length > 40) errors.name = 'The name must be 40 characters or fewer.'

  const amountError = checkAmount(values.amount)
  if (amountError) errors.amount = amountError

  if (!FREQUENCIES.includes(values.frequency)) {
    errors.frequency = 'Choose weekly or monthly.'
  }

  if (values.startDate === '') errors.startDate = 'Pick a start date.'
  else if (!isValidDate(values.startDate)) errors.startDate = 'Enter a valid date.'

  return errors
}

export function validateContribution(values, today = todayISO()) {
  const errors = {}

  if (values.memberId === '') errors.memberId = 'Choose who is paying.'

  const amountError = checkAmount(values.amount)
  if (amountError) errors.amount = amountError

  if (values.date === '') errors.date = 'Pick the date it was paid.'
  else if (!isValidDate(values.date)) errors.date = 'Enter a valid date.'
  else if (values.date > today) errors.date = "The date can't be in the future."

  return errors
}
