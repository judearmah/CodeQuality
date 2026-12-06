// Handles the three fetch states. The page content only shows once the data is ready.
function DataGate({ status, error, onRetry, children }) {
  if (status === 'loading') {
    return (
      <div
        role="status"
        className="animate-pulse rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500"
      >
        Loading your groups&hellip;
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-800">
        <p className="font-semibold">We couldn&apos;t load your groups.</p>
        <p className="mt-1 text-sm">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          Try again
        </button>
      </div>
    )
  }

  return children
}

export default DataGate
