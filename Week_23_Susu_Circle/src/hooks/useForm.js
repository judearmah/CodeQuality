import { useState } from 'react'

// One values object holds every input. `validate` is a plain function that returns an
// object of error messages. `onValid` runs only when there are no errors. It can be
// async: the form resets only when it finishes without returning false, so a failed
// save keeps what the person typed.
function useForm(initialValues, validate, onValid) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)
    // After the first submit attempt, errors update as the person types.
    if (submitted) setErrors(validate(nextValues))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const foundErrors = validate(values)
    setErrors(foundErrors)
    setSubmitted(true)

    const firstInvalid = Object.keys(foundErrors)[0]
    if (firstInvalid) {
      event.currentTarget.elements.namedItem(firstInvalid)?.focus()
      return
    }

    const succeeded = await onValid(values)
    if (succeeded === false) return

    setValues(initialValues)
    setErrors({})
    setSubmitted(false)
  }

  return { values, errors, handleChange, handleSubmit }
}

export default useForm
