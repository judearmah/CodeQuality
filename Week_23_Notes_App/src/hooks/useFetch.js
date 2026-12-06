import { useEffect, useState } from 'react'
import axios from 'axios'
import { getWithRetry } from '../api'
import { getErrorMessage } from '../utils/getErrorMessage'

// Loads JSON from `url` via the axios client. status is 'idle' (skipped), 'loading', 'error' or 'ready'.
// `skip` stops the request. `transform` can check or reshape the data, and throw if it is wrong.
// retry() tries again after an error.
function useFetch(url, { skip = false, transform = (data) => data } = {}) {
  const [data, setData] = useState(null)
  const [status, setStatus] = useState(skip ? 'idle' : 'loading')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (skip) {
      setData(null)
      setError('')
      setStatus('idle')
      return undefined
    }

    const controller = new AbortController()
    setStatus('loading')
    setError('')

    getWithRetry(url, { signal: controller.signal })
      .then((response) => {
        setData(transform(response.data))
        setStatus('ready')
      })
      .catch((caught) => {
        if (axios.isCancel(caught) || caught.name === 'AbortError' || caught.name === 'CanceledError') {
          return
        }
        setError(getErrorMessage(caught, 'Could not load your notes.'))
        setStatus('error')
      })

    return () => controller.abort()
    // transform is a plain function that is not expected to change between renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, skip, attempt])

  function retry() {
    setError('')
    setStatus('loading')
    setAttempt((current) => current + 1)
  }

  return { data, setData, status, error, retry }
}

export default useFetch
