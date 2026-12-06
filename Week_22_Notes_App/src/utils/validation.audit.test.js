import assert from 'node:assert/strict'
import test from 'node:test'
import { validateNote } from './validation.js'
import { validateNoteAI } from './validation.ai.js'

test('normal input: both validators accept a valid note with surrounding spaces', () => {
  const normal = {
    title: '  Read chapter 4  ',
    body: 'Focus on React state and forms.',
    category: 'study',
    pinned: true,
  }

  assert.deepEqual(validateNote(normal), {})
  assert.deepEqual(validateNoteAI(normal), {})
})

test('empty input: both validators return all three field errors in form order', () => {
  const empty = { title: '   ', body: '', category: '' }
  const expected = {
    title: 'Enter a title.',
    body: 'Write something in the note.',
    category: 'Choose a category.',
  }

  assert.deepEqual(validateNote(empty), expected)
  assert.deepEqual(validateNoteAI(empty), expected)
})

test('odd input: original crashes on missing/non-string fields while rebuilt returns safe errors', () => {
  const oddMissing = null
  const oddTypes = { title: 123, body: null, category: 'unknown' }
  const tooLong = { title: 'a'.repeat(85), body: 'Valid body', category: 'general' }

  assert.throws(() => validateNote(oddMissing), TypeError)
  assert.deepEqual(validateNoteAI(oddMissing), {
    title: 'Enter a title.',
    body: 'Write something in the note.',
    category: 'Choose a category.',
  })

  assert.throws(() => validateNote(oddTypes), TypeError)
  assert.deepEqual(validateNoteAI(oddTypes), {
    title: 'Enter a title.',
    body: 'Write something in the note.',
    category: 'Choose a category.',
  })

  assert.deepEqual(validateNote(tooLong), {})
  assert.deepEqual(validateNoteAI(tooLong), {
    title: 'The title must be 80 characters or fewer.',
  })
})
