import { useContext } from 'react'
import { NotesContext } from '../context/NotesContextObject'

// Reads the notes context. Throws a clear error when used outside <NotesProvider>.
function useNotes() {
  const notesContext = useContext(NotesContext)
  if (notesContext === null) {
    throw new Error('useNotes must be used inside <NotesProvider>. Wrap your app in main.jsx.')
  }
  return notesContext
}

export default useNotes
