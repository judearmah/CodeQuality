export function isValidNote(note) {
  return (
    note !== null &&
    typeof note === 'object' &&
    typeof note._id === 'string' &&
    typeof note.title === 'string' &&
    typeof note.body === 'string' &&
    typeof note.pinned === 'boolean' &&
    (note.category === undefined || typeof note.category === 'string')
  )
}

export function isValidNotes(data) {
  if (Array.isArray(data)) {
    return data.every(isValidNote)
  }
  if (data !== null && typeof data === 'object' && Array.isArray(data.notes)) {
    return data.notes.every(isValidNote)
  }
  return false
}

// category and tags are optional, so notes saved by earlier versions still load.
export function normaliseNotes(notes) {
  return notes.map((note) => ({
    ...note,
    category: note.category ?? 'general',
    tags: Array.isArray(note.tags) ? note.tags : [],
    owner: note.owner ?? null,
  }))
}

export function parseNotesResponse(data) {
  if (Array.isArray(data)) {
    const notes = normaliseNotes(data)
    return { notes, page: 1, pages: 1, total: notes.length }
  }
  const notes = normaliseNotes(data.notes)
  return {
    notes,
    page: data.page ?? 1,
    pages: data.pages ?? 1,
    total: data.total ?? notes.length,
  }
}
