import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api'
import useAuth from '../hooks/useAuth'
import useFetch from '../hooks/useFetch'
import { NotesContext } from './NotesContextObject'
import { isValidNotes, normaliseNotes, parseNotesResponse } from '../utils/noteData'
import { getErrorMessage } from '../utils/getErrorMessage'

const EMPTY_NOTES = []

function parseNotes(data) {
  if (!isValidNotes(data)) throw new Error('The notes response is not in the expected format.')
  return parseNotesResponse(data)
}

// Holds the notes and every server-backed way of changing them, so pages and components
// can use them through useNotes() instead of props.
export function NotesProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [savingKeys, setSavingKeys] = useState({})
  const [actionError, setActionError] = useState('')
  const [tags, setTags] = useState([])
  const [selectedTag, setSelectedTag] = useState('')
  const [onlyMine, setOnlyMine] = useState(false)

  const search = searchParams.get('search') || ''
  const parsedPage = Number.parseInt(searchParams.get('page') || '1', 10)
  const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage

  const setSearch = useCallback(
    (nextSearch) => {
      const value = typeof nextSearch === 'string' ? nextSearch : ''
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value.trim()) {
            next.set('search', value)
          } else {
            next.delete('search')
          }
          next.delete('page')
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (nextPageOrUpdater) => {
      setSearchParams((prev) => {
        const current = Math.max(1, Number.parseInt(prev.get('page') || '1', 10) || 1)
        const resolved =
          typeof nextPageOrUpdater === 'function' ? nextPageOrUpdater(current) : nextPageOrUpdater
        const safePage = Math.max(1, Number.parseInt(String(resolved), 10) || 1)
        const next = new URLSearchParams(prev)
        if (safePage <= 1) {
          next.delete('page')
        } else {
          next.set('page', String(safePage))
        }
        return next
      })
    },
    [setSearchParams],
  )

  const params = new URLSearchParams()
  params.set('page', String(page))
  if (search.trim()) params.set('search', search.trim())
  if (selectedTag) params.set('tag', selectedTag)

  const endpoint = `${onlyMine ? '/notes/mine' : '/notes'}?${params.toString()}`

  const {
    data: fetchedPage,
    setData: setFetchedPage,
    status,
    error,
    retry,
  } = useFetch(endpoint, { skip: !isAuthenticated, transform: parseNotes })

  useEffect(() => {
    if (!isAuthenticated) {
      setTags([])
      return undefined
    }
    let cancelled = false
    api
      .get('/tags')
      .then(({ data }) => {
        if (!cancelled && Array.isArray(data)) {
          setTags(data)
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [isAuthenticated])

  const notes = fetchedPage?.notes ?? EMPTY_NOTES
  const totalPages = fetchedPage?.pages ?? 1
  const totalNotes = fetchedPage?.total ?? notes.length
  const currentPage = fetchedPage?.page ?? page
  const isSaving = Object.keys(savingKeys).length > 0

  function isKeySaving(key) {
    return Boolean(savingKeys[key])
  }

  function clearActionError() {
    setActionError('')
  }

  async function runSaving(key, task, fallbackError) {
    setActionError('')
    setSavingKeys((current) => ({ ...current, [key]: true }))
    try {
      return await task()
    } catch (caught) {
      setActionError(getErrorMessage(caught, fallbackError))
      return null
    } finally {
      setSavingKeys((current) => {
        const next = { ...current }
        delete next[key]
        return next
      })
    }
  }

  // Posts a new note to the server and adds the saved note to the list.
  async function addNote(values) {
    const payload = {
      title: values.title.trim(),
      body: values.body.trim(),
      pinned: values.pinned,
      category: values.category,
      tags: Array.isArray(values.tags) ? values.tags : [],
    }
    const saved = await runSaving(
      'add',
      async () => {
        const { data } = await api.post('/notes', payload)
        const [normalised] = normaliseNotes([data])
        setFetchedPage((current) => {
          const prevNotes = current?.notes ?? []
          return {
            ...(current ?? { page: 1, pages: 1, total: 0 }),
            notes: [normalised, ...prevNotes].slice(0, 5),
            total: (current?.total ?? 0) + 1,
          }
        })
        return normalised
      },
      'Could not save the note.',
    )
    return saved ? saved._id : null
  }

  async function updateNote(id, values) {
    const payload = {
      title: values.title.trim(),
      body: values.body.trim(),
      pinned: values.pinned,
      category: values.category,
      tags: Array.isArray(values.tags) ? values.tags : [],
    }
    const updated = await runSaving(
      `edit-${id}`,
      async () => {
        const { data } = await api.patch(`/notes/${id}`, payload)
        const [normalised] = normaliseNotes([data])
        setFetchedPage((current) =>
          current
            ? { ...current, notes: current.notes.map((note) => (note._id === id ? normalised : note)) }
            : current,
        )
        return normalised
      },
      'Could not update the note.',
    )
    return Boolean(updated)
  }

  async function deleteNote(id) {
    const deleted = await runSaving(
      `delete-${id}`,
      async () => {
        await api.delete(`/notes/${id}`)
        setFetchedPage((current) =>
          current
            ? {
                ...current,
                notes: current.notes.filter((note) => note._id !== id),
                total: Math.max(0, (current.total ?? 1) - 1),
              }
            : current,
        )
        return true
      },
      'Could not delete the note.',
    )
    return Boolean(deleted)
  }

  async function togglePin(id) {
    const target = notes.find((note) => note._id === id)
    if (!target) return false
    const updated = await runSaving(
      `pin-${id}`,
      async () => {
        const { data } = await api.patch(`/notes/${id}/pin`)
        const [normalised] = normaliseNotes([data])
        setFetchedPage((current) =>
          current
            ? { ...current, notes: current.notes.map((note) => (note._id === id ? normalised : note)) }
            : current,
        )
        return normalised
      },
      'Could not update pin status.',
    )
    return Boolean(updated)
  }

  async function clearAll() {
    const cleared = await runSaving(
      'clear',
      async () => {
        await Promise.all(notes.map((note) => api.delete(`/notes/${note._id}`)))
        setFetchedPage((current) => (current ? { ...current, notes: [], total: 0 } : current))
        return true
      },
      'Could not clear all notes.',
    )
    return Boolean(cleared)
  }

  const value = {
    notes,
    tags,
    page: currentPage,
    totalPages,
    totalNotes,
    setPage,
    search,
    setSearch,
    selectedTag,
    setSelectedTag,
    onlyMine,
    setOnlyMine,
    status,
    error,
    retry,
    isSaving,
    isKeySaving,
    actionError,
    clearActionError,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    clearAll,
  }

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
}
