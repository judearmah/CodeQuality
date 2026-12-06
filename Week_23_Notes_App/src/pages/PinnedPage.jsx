import DataGate from '../components/DataGate'
import NoteList from '../components/NoteList'
import useNotes from '../hooks/useNotes'

function PinnedPage() {
  const { notes } = useNotes()
  const pinnedNotes = notes.filter((note) => note.pinned)

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-slate-900">Pinned notes</h1>
      <DataGate>
        <NoteList notes={pinnedNotes} emptyMessage="No pinned notes yet" />
      </DataGate>
    </div>
  )
}

export default PinnedPage
