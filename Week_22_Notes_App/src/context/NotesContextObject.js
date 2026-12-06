import { createContext } from 'react'

// The context itself. NotesProvider fills it, and useNotes() reads it.
export const NotesContext = createContext(null)
