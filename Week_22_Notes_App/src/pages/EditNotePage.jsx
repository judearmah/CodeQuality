import { Link, useNavigate, useParams } from 'react-router-dom'
import DataGate from '../components/DataGate'
import NoteForm from '../components/NoteForm'
import useNotes from '../hooks/useNotes'

function EditNotePage() {
  const { notes, updateNote } = useNotes()
  const { id } = useParams()
  const navigate = useNavigate()
  const note = notes.find((item) => String(item._id) === id)

  async function saveChanges(values) {
    const updated = await updateNote(note._id, values)
    if (updated) navigate(`/note/${note._id}`)
    return updated
  }

  return (
    <div>
      <Link
        to={note ? `/note/${note._id}` : '/'}
        className="mb-4 inline-block rounded text-sm font-medium text-indigo-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        &larr; {note ? 'Back to note' : 'Back to notes'}
      </Link>

      <DataGate>
        {note ? (
          <NoteForm
            key={note._id}
            heading="Edit note"
            submitLabel="Save changes"
            initialValues={{
              title: note.title,
              body: note.body,
              pinned: note.pinned,
              category: note.category,
              tags: (note.tags ?? []).map((tag) => (typeof tag === 'string' ? tag : tag._id)),
            }}
            resetOnSuccess={false}
            onSubmit={saveChanges}
          >
            <Link
              to={`/note/${note._id}`}
              className="rounded text-sm font-medium text-slate-600 hover:text-indigo-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Cancel
            </Link>
          </NoteForm>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-lg font-medium text-slate-700">Note not found</p>
          </div>
        )}
      </DataGate>
    </div>
  )
}

export default EditNotePage
