import { useState } from 'react'

// One values object holds every input, and one handleChange updates it (checkboxes included).
// `validate` is a plain function that returns an object of error messages.
// `onValid` runs only when there are no errors.
function useForm(initialValues, validate, onValid, { resetOnSuccess = true } = {}) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, type, value, checked } = event.target
    const nextValues = { ...values, [name]: type === 'checkbox' ? checked : value }
    setValues(nextValues)
    // After the first submit attempt, errors update as the person types.
    if (submitted) setErrors(validate(nextValues))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const foundErrors = validate(values)
    setErrors(foundErrors)
    setSubmitted(true)

    const firstInvalid = Object.keys(foundErrors)[0]
    if (firstInvalid) {
      event.currentTarget.elements.namedItem(firstInvalid)?.focus()
      return
    }

    setIsSubmitting(true)
    try {
      const result = await onValid(values)
      if (result !== false && resetOnSuccess) {
        setValues(initialValues)
        setErrors({})
        setSubmitted(false)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return { values, errors, isSubmitting, handleChange, handleSubmit }
}

export default useForm
