import { useEffect, useState } from 'react'

function readStoredValue(storageKey, initialValue, isValid, transform) {
  try {
    const savedJson = localStorage.getItem(storageKey)
    if (savedJson === null) return initialValue
    const parsed = JSON.parse(savedJson)
    return isValid(parsed) ? transform(parsed) : initialValue
  } catch {
    return initialValue
  }
}

// Works like useState, but the value is saved to localStorage and loaded back on start.
// `isValid` rejects saved data in the wrong shape. `transform` tidies valid saved data.
// Nothing is written until the value changes, so a page refresh never saves an empty placeholder.
function useLocalStorage(storageKey, initialValue, { isValid = () => true, transform = (value) => value } = {}) {
  const [loadedValue] = useState(() => readStoredValue(storageKey, initialValue, isValid, transform))
  const [storedValue, setStoredValue] = useState(loadedValue)

  useEffect(() => {
    if (storedValue === loadedValue) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(storedValue))
    } catch {
      // Storage is full or blocked: the app keeps working, the value just will not survive a refresh.
    }
  }, [storageKey, storedValue, loadedValue])

  return [storedValue, setStoredValue]
}

export default useLocalStorage
