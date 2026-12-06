import { Link } from 'react-router-dom'
import useNotes from '../hooks/useNotes'
import { getCategoryLabel } from '../utils/categories'

function NoteCard({ id, title, body, pinned, category, owner, tags = [] }) {
  const { deleteNote, togglePin, isKeySaving } = useNotes()
  const isPinning = isKeySaving(`pin-${id}`)
  const isDeleting = isKeySaving(`delete-${id}`)

  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 break-words text-lg font-semibold text-slate-900">
          <Link
            to={`/note/${id}`}
            className="rounded hover:text-indigo-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {title}
          </Link>
        </h2>
        {pinned && (
          <span className="shrink-0 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
            Pinned
          </span>
        )}
      </div>
      <p className="mt-2 break-words text-slate-600">{body}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="font-medium uppercase tracking-wide">{getCategoryLabel(category)}</span>
        {owner?.email && (
          <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">
            Owner: {owner.email}
          </span>
        )}
      </div>
      {tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((tag) => {
            const tagId = typeof tag === 'string' ? tag : tag._id
            const tagName = typeof tag === 'string' ? tag : tag.name
            return (
              <span
                key={tagId}
                className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
              >
                #{tagName}
              </span>
            )
          })}
        </div>
      )}
      <div className="mt-auto flex gap-2 pt-4">
        <button
          type="button"
          onClick={() => togglePin(id)}
          disabled={isPinning || isDeleting}
          aria-label={pinned ? `Unpin ${title}` : `Pin ${title}`}
          className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPinning ? 'Saving...' : pinned ? 'Unpin' : 'Pin'}
        </button>
        <Link
          to={`/note/${id}/edit`}
          aria-label={`Edit ${title}`}
          className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          Edit
        </Link>
        <button
          type="button"
          onClick={() => deleteNote(id)}
          disabled={isDeleting || isPinning}
          aria-label={`Delete ${title}`}
          className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-700 hover:border-red-400 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isDeleting ? 'Saving...' : 'Delete'}
        </button>
      </div>
    </article>
  )
}

export default NoteCard
