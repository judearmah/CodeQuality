import useNotes from '../hooks/useNotes'

// Handles the three fetch states plus global saving and mutation error banners.
function DataGate({ children }) {
  const { status, error, retry, isSaving, actionError, clearActionError } = useNotes()

  if (status === 'loading') {
    return (
      <div
        role="status"
        className="animate-pulse rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500"
      >
        Loading notes...
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-800">
        <p className="font-semibold">Couldn&apos;t load your notes.</p>
        <p className="mt-1 text-sm">{error}</p>
        <button
          type="button"
          onClick={retry}
          className="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {isSaving && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-md border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-800"
        >
          Saving...
        </p>
      )}
      {actionError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <p>{actionError}</p>
          <button
            type="button"
            onClick={clearActionError}
            className="shrink-0 rounded font-medium underline hover:text-red-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            Dismiss
          </button>
        </div>
      )}
      {children}
    </div>
  )
}

export default DataGate
