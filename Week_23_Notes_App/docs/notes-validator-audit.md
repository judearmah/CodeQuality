# Notes Validator Audit (Week 11 Class Exercise)

Follows the four steps (**ASK -> READ -> TEST -> EXPLAIN**) on `validateNote` in `src/utils/validation.js`, plus the **Challenge** check on `src/hooks/useForm.js`.

---

## 1. ASK (Prompt + Context)

> Rebuild `validateNote(values)` in `src/utils/validation.js` for a React + Vite Notes App.
>
> Context:
> - `NoteForm.jsx` passes `{ title, body, category, pinned }` into `useForm(initialValues, validateNote, onSubmit)`.
> - `CATEGORIES` is imported from `./categories.js` as objects shaped `{ value, label }`.
> - Rules: `title` is required and at least 3 trimmed characters (`NoteForm.jsx` uses `maxLength={80}`); `body` is required (`maxLength={500}`); `category` must match one of the `CATEGORIES` values.
> - Return `{}` when valid, or an object of error messages keyed by `title`, `body`, `category` in form order so `useForm.js` focuses the first invalid field. Guard against missing or non-string inputs instead of throwing.

---

## 2. AI Answer (`src/utils/validation.ai.js`)

```js
import { CATEGORIES } from './categories.js'

const VALID_CATEGORY_VALUES = new Set(CATEGORIES.map((category) => category.value))
const TITLE_MIN = 3
const TITLE_MAX = 80
const BODY_MAX = 500

function readText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

export function validateNoteAI(values) {
  const safeValues = values && typeof values === 'object' ? values : {}
  const errors = {}

  const title = readText(safeValues.title)
  if (title === '') {
    errors.title = 'Enter a title.'
  } else if (title.length < TITLE_MIN) {
    errors.title = 'The title needs at least 3 characters.'
  } else if (title.length > TITLE_MAX) {
    errors.title = `The title must be ${TITLE_MAX} characters or fewer.`
  }

  const body = readText(safeValues.body)
  if (body === '') {
    errors.body = 'Write something in the note.'
  } else if (body.length > BODY_MAX) {
    errors.body = `The note must be ${BODY_MAX} characters or fewer.`
  }

  const category = typeof safeValues.category === 'string' ? safeValues.category : ''
  if (!VALID_CATEGORY_VALUES.has(category)) {
    errors.category = 'Choose a category.'
  }

  return errors
}
```

---

## 3. READ (Line-by-Line Comparison)

| Area | Original (`src/utils/validation.js`) | AI Version (`src/utils/validation.ai.js`) |
| --- | --- | --- |
| **Category lookup** | `CATEGORIES.some((category) => category.value === values.category)` checks the 4-item array on each call. | Precomputes `VALID_CATEGORY_VALUES` once as a `Set` at module load, then checks `.has(category)`. |
| **Input safety** | Calls `values.title.trim()` and `values.body.trim()` directly (throws `TypeError` if `values` is `null` or a field is not a string). | Normalizes `values` to `safeValues` (`{}` fallback) and uses `readText(value)` to return `''` for non-strings. |
| **Length limits** | Only checks `title.length < 3`; relies on HTML `maxLength={80}` / `500` in `NoteForm.jsx`. | Enforces `TITLE_MAX` (`80`) and `BODY_MAX` (`500`) in JavaScript as well. |
| **Key order** | Sets `errors.title`, `errors.body`, `errors.category` in form order. | Preserves the exact same `title`, `body`, `category` key order for `useForm.js`. |

### Explaining every line of `validateNoteAI`
- **Line 1:** Imports the allowed `{ value, label }` category objects from `./categories.js`.
- **Line 3:** Extracts just the `value` strings into a `Set` so membership checks are O(1) and clean to read.
- **Lines 4–6:** Stores the minimum title length (`3`) and max lengths (`80`, `500`) as named constants instead of magic numbers.
- **Lines 8–10:** `readText` checks `typeof value === 'string'` before calling `.trim()`, returning `''` for `undefined`, `null`, or numbers.
- **Line 13:** Ensures `safeValues` is always an object (`values` if truthy and an object, otherwise `{}`).
- **Lines 16–23:** Validates `title` for empty, too short (`< 3`), or too long (`> 80`).
- **Lines 25–30:** Validates `body` for empty or too long (`> 500`).
- **Lines 32–35:** Coerces non-string `category` to `''` and flags an error unless it exists in `VALID_CATEGORY_VALUES`.
- **Line 37:** Returns `errors` (`{}` means valid).

---

## 4. TEST (`src/utils/validation.audit.test.js`)

Run both versions side by side from `Week_11_Notes_App`:

```bash
node --test src/utils/validation.audit.test.js
```

Test cases included:
1. **Normal input:** `{ title: '  Read chapter 4  ', body: 'Focus on React state and forms.', category: 'study', pinned: true }` -> both return `{}`.
2. **Empty input:** `{ title: '   ', body: '', category: '' }` -> both return `{ title: 'Enter a title.', body: 'Write something in the note.', category: 'Choose a category.' }`.
3. **Odd inputs:**
   - `null` and `{ title: 123, body: null, category: 'unknown' }` -> original `validateNote` throws `TypeError` on `.trim()`, while `validateNoteAI` returns field errors safely.
   - `{ title: 'a'.repeat(85), body: 'Valid body', category: 'general' }` -> original `validateNote` returns `{}` (misses max length), while `validateNoteAI` flags the 80-character limit.

---

## 5. EXPLAIN (Better, Worse, and What to Change)

- **What is better:** `validateNoteAI` does not crash on `null`, `undefined`, or non-string inputs (`readText`), and it enforces the `80` / `500` character limits in JS instead of trusting browser `maxLength` attributes alone.
- **What is worse:** `TITLE_MAX = 80` and `BODY_MAX = 500` are duplicated from `NoteForm.jsx` (`maxLength={80}` / `maxLength={500}`), so updating one without the other creates drift. Also, creating a `Set` for 4 static categories is slightly more boilerplate than `CATEGORIES.some(...)`, and `readText(123)` reports `"Enter a title."` rather than a type mismatch.
- **What I would change:** Keep `readText` and the `safeValues` guard from `validateNoteAI`, export `TITLE_MAX` and `BODY_MAX` from `src/utils/validation.js` so `NoteForm.jsx` imports the same constants, and keep `CATEGORIES.some(...)` for simplicity.

---

## 6. CHALLENGE (Checking Code I Wanted Explained)

**Target line (`src/hooks/useForm.js`, lines 28–31):**
```js
const firstInvalid = Object.keys(foundErrors)[0]
if (firstInvalid) {
  event.currentTarget.elements.namedItem(firstInvalid)?.focus()
  return
}
```

- **Explanation:** `Object.keys(foundErrors)[0]` relies on object property insertion order in JavaScript (`title`, then `body`, then `category`) to find the first failing field name. `event.currentTarget.elements` is the `<form>` element's `HTMLFormControlsCollection`, and `.namedItem(firstInvalid)` looks up the DOM input/textarea/select whose `name` attribute matches that key, then calls `.focus()` safely via optional chaining `?.`.
- **Checked against real behaviour in `NoteForm.jsx` and `Field.jsx`:** `Field.jsx` forwards `name={name}` onto `<Control>`, and `NoteForm.jsx` passes `name="title"`, `name="body"`, and `name="category"` in the exact same top-to-bottom order that `validateNote` inserts keys into `errors`. So when `title` is valid and `body` is empty, `firstInvalid` is `'body'`, and `.namedItem('body')` focuses `<textarea name="body">`. If a validator inserted keys in a different order (for example checking `category` before `title`), focus would jump to the bottom dropdown first even though the rule order hadn't changed visually.
