import assert from 'node:assert/strict'
import test from 'node:test'
import api, { getErrorMessage, getWithRetry } from './api.js'

test('getErrorMessage returns friendly sentences for API, timeout, and network errors', () => {
  assert.equal(
    getErrorMessage({ response: { status: 503, data: { error: 'The database is temporarily unavailable.' } } }),
    'The database is temporarily unavailable.',
  )
  assert.equal(
    getErrorMessage({ response: { status: 502, data: '<html>Bad Gateway</html>' } }),
    'The server is having trouble right now. Please try again in a moment.',
  )
  assert.equal(
    getErrorMessage({ code: 'ECONNABORTED', message: 'timeout of 8000ms exceeded' }),
    'The server took too long to answer. Please try again.',
  )
  assert.equal(
    getErrorMessage({ request: {} }),
    'Could not reach the server. Please check your connection and try again.',
  )
})

test('getWithRetry retries transient 503 errors and succeeds, but never retries 400 client errors', async () => {
  const originalGet = api.get
  let calls = 0

  api.get = async () => {
    calls += 1
    if (calls < 3) {
      const err = new Error('Service Unavailable')
      err.response = { status: 503, data: { error: 'Unavailable' } }
      throw err
    }
    return { data: { ok: true } }
  }

  try {
    const res = await getWithRetry('/groups', {}, 2, 10)
    assert.deepEqual(res.data, { ok: true })
    assert.equal(calls, 3)

    calls = 0
    api.get = async () => {
      calls += 1
      const err = new Error('Bad Request')
      err.response = { status: 400, data: { error: 'Invalid id.' } }
      throw err
    }

    await assert.rejects(() => getWithRetry('/groups/bad', {}, 2, 10))
    assert.equal(calls, 1)
  } finally {
    api.get = originalGet
  }
})
