// Shows the state of the latest create, update or delete request:
// saving, saved, or an error with a Dismiss button.
function RequestStatus({ request, onDismiss }) {
  if (request.state === 'idle') return null

  const styles = {
    saving: 'border-slate-300 bg-white text-slate-700',
    saved: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    error: 'border-red-300 bg-red-50 text-red-800',
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-10 flex justify-center px-4">
      <div
        role={request.state === 'error' ? 'alert' : 'status'}
        className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg ${styles[request.state]}`}
      >
        <span>{request.message}</span>
        {request.state === 'error' && (
          <button
            type="button"
            onClick={onDismiss}
            className="rounded-md border border-red-300 bg-white px-2 py-0.5 text-xs font-semibold text-red-800 hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  )
}

export default RequestStatus
