import Field from './Field'
import useForm from '../hooks/useForm'
import useNotes from '../hooks/useNotes'
import { CATEGORIES } from '../utils/categories'
import { validateNote } from '../utils/validation'

const emptyNote = { title: '', body: '', pinned: false, category: 'general', tags: [] }

// Used for both adding and editing. `initialValues` is the note being edited, or an empty note.
function NoteForm({
  heading = 'New note',
  submitLabel = 'Add note',
  initialValues = emptyNote,
  resetOnSuccess = true,
  onSubmit,
  children,
}) {
  const { tags: availableTags } = useNotes()
  const { values, errors, isSubmitting, handleChange, handleSubmit } = useForm(
    initialValues,
    validateNote,
    onSubmit,
    { resetOnSuccess },
  )

  const selectedTagIds = Array.isArray(values.tags) ? values.tags : []

  function toggleTag(tagId) {
    const nextTags = selectedTagIds.includes(tagId)
      ? selectedTagIds.filter((id) => id !== tagId)
      : [...selectedTagIds, tagId]
    handleChange({ target: { name: 'tags', type: 'select-multiple', value: nextTags } })
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-slate-900">{heading}</h2>

      <Field
        id="note-title"
        name="title"
        label="Title"
        type="text"
        value={values.title}
        onChange={handleChange}
        error={errors.title}
        placeholder="e.g. Read chapter 4"
        maxLength={80}
        autoComplete="off"
      />
      <Field
        id="note-body"
        name="body"
        label="Note"
        as="textarea"
        rows={4}
        value={values.body}
        onChange={handleChange}
        error={errors.body}
        placeholder="Write something..."
        maxLength={500}
      />
      <Field
        id="note-category"
        name="category"
        label="Category"
        as="select"
        value={values.category}
        onChange={handleChange}
        error={errors.category}
      >
        {CATEGORIES.map((category) => (
          <option key={category.value} value={category.value}>
            {category.label}
          </option>
        ))}
      </Field>

      {availableTags.length > 0 && (
        <div>
          <span className="block text-sm font-medium text-slate-700">Tags</span>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {availableTags.map((tag) => {
              const checked = selectedTagIds.includes(tag._id)
              return (
                <label
                  key={tag._id}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                    checked
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-indigo-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleTag(tag._id)}
                    className="sr-only"
                  />
                  {tag.name}
                </label>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <input
          id="note-pinned"
          name="pinned"
          type="checkbox"
          checked={values.pinned}
          onChange={handleChange}
          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
        />
        <label htmlFor="note-pinned" className="text-sm font-medium text-slate-700">
          Pin this note
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
        {children}
      </div>
    </form>
  )
}

export default NoteForm
