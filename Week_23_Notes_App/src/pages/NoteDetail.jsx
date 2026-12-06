import { Link, useNavigate, useParams } from 'react-router-dom'
import DataGate from '../components/DataGate'
import useNotes from '../hooks/useNotes'
import { getCategoryLabel } from '../utils/categories'

function NoteDetail() {
  const { notes, deleteNote, togglePin, isKeySaving } = useNotes()
  const { id } = useParams()
  const navigate = useNavigate()
  const note = notes.find((item) => String(item._id) === id)
  const isPinning = note ? isKeySaving(`pin-${note._id}`) : false
  const isDeleting = note ? isKeySaving(`delete-${note._id}`) : false

  async function handleDelete() {
    const deleted = await deleteNote(note._id)
    if (deleted) navigate('/')
  }

  return (
    <div>
      <Link
        to="/"
        className="mb-4 inline-block rounded text-sm font-medium text-indigo-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        &larr; Back to notes
      </Link>

      <DataGate>
        {note ? (
          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <div className="flex items-start justify-between gap-3">
              <h1 className="min-w-0 break-words text-2xl font-bold text-slate-900">{note.title}</h1>
              {note.pinned && (
                <span className="shrink-0 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                  Pinned
                </span>
              )}
            </div>
            <p className="mt-4 whitespace-pre-wrap break-words text-lg text-slate-700">{note.body}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-medium uppercase tracking-wide">{getCategoryLabel(note.category)}</span>
              {note.owner?.email && (
                <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">
                  Owner: {note.owner.email}
                </span>
              )}
            </div>
            {Array.isArray(note.tags) && note.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {note.tags.map((tag) => {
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
            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => togglePin(note._id)}
                disabled={isPinning || isDeleting}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPinning ? 'Saving...' : note.pinned ? 'Unpin' : 'Pin'}
              </button>
              <Link
                to={`/note/${note._id}/edit`}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Edit
              </Link>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting || isPinning}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-red-400 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? 'Saving...' : 'Delete'}
              </button>
            </div>
          </article>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-lg font-medium text-slate-700">Note not found</p>
          </div>
        )}
      </DataGate>
    </div>
  )
}

export default NoteDetail
