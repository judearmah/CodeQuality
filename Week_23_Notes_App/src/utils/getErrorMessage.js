export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback

  if (error.code === 'ECONNABORTED' || error.message?.toLowerCase().includes('timeout')) {
    return 'The request timed out after 15 seconds. Please try again.'
  }

  if (!error.response) {
    return 'Could not reach the server. Please check your connection and try again.'
  }

  const { status, data } = error.response
  const serverMessage =
    typeof data?.error === 'string' && data.error.trim() !== '' ? data.error.trim() : ''

  if (status === 503) {
    return serverMessage || 'The service is temporarily unavailable. Please try again shortly.'
  }

  if (status >= 500) {
    return 'Something went wrong on our end. Please try again later.'
  }

  if (status === 401) {
    return serverMessage || 'Please log in to continue.'
  }

  if (status === 403) {
    return serverMessage || 'You do not have permission to perform this action.'
  }

  return serverMessage || error.message || fallback
}
