import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { getErrorMessage, getWithRetry } from '../api'

// READ: loads a list from the server and reports loading and error states.
// `setData` lets the caller update the list with what the server returned after a
// create, update or delete, so the page stays in step without a full reload.
function useFetch(url, initialData = []) {
  const [data, setData] = useState(initialData)
  const [loading, setLoading] = useState(Boolean(url))
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!url) return undefined

    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError('')
      try {
        const response = await getWithRetry(url, { signal: controller.signal })
        if (response.data === null || typeof response.data !== 'object') {
          throw new Error('The server sent data in an unexpected format.')
        }
        setData(response.data)
      } catch (caught) {
        if (axios.isCancel(caught)) return
        setError(getErrorMessage(caught))
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [url, attempt])

  const refetch = useCallback(() => setAttempt((count) => count + 1), [])

  return {
    data,
    setData,
    loading: Boolean(url) && loading,
    error: url ? error : '',
    refetch,
  }
}

export default useFetch
