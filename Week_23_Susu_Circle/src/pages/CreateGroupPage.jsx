import { Link, useNavigate } from 'react-router-dom'
import DataGate from '../components/DataGate'
import Field from '../components/Field'
import useForm from '../hooks/useForm'
import { FREQUENCIES, validateGroup } from '../utils/validation'

const initialValues = { name: '', amount: '', frequency: '', startDate: '' }

function CreateGroupPage({ status, error, onRetry, saving, onAddGroup, user }) {
  const navigate = useNavigate()

  async function createGroup(values) {
    const newId = await onAddGroup({
      name: values.name.trim(),
      amount: Number(values.amount),
      frequency: values.frequency,
      startDate: values.startDate,
    })
    if (newId === null) return false // The save failed: keep the form filled in.
    navigate(`/groups/${newId}`)
    return true
  }

  const { values, errors, handleChange, handleSubmit } = useForm(initialValues, validateGroup, createGroup)

  return (
    <div>
      <Link
        to="/groups"
        className="mb-4 inline-block rounded text-sm font-medium text-emerald-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        &larr; All groups
      </Link>

      <DataGate status={status} error={error} onRetry={onRetry}>
        <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Create group</h1>
          <p className="mt-1 text-sm text-slate-500">
            Set up a new susu group. You can add its members on the next page.
          </p>

          {!user && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Only registered members can create groups.{' '}
              <Link to="/login" className="font-semibold underline hover:text-amber-950">
                Log in or register
              </Link>{' '}
              first.
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <Field
              id="group-name"
              name="name"
              label="Group name"
              type="text"
              value={values.name}
              onChange={handleChange}
              error={errors.name}
              placeholder="e.g. Neighbourhood Susu"
              autoComplete="off"
            />
            <Field
              id="group-amount"
              name="amount"
              label="Contribution amount (GH₵)"
              type="number"
              inputMode="decimal"
              step="0.01"
              value={values.amount}
              onChange={handleChange}
              error={errors.amount}
              placeholder="100"
            />
            <Field
              id="group-frequency"
              name="frequency"
              label="How often"
              as="select"
              value={values.frequency}
              onChange={handleChange}
              error={errors.frequency}
            >
              <option value="">Choose frequency</option>
              {FREQUENCIES.map((frequency) => (
                <option key={frequency} value={frequency}>
                  {frequency.charAt(0).toUpperCase() + frequency.slice(1)}
                </option>
              ))}
            </Field>
            <Field
              id="group-start"
              name="startDate"
              label="Start date"
              type="date"
              value={values.startDate}
              onChange={handleChange}
              error={errors.startDate}
            />
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-emerald-600 px-5 py-2.5 font-medium text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Creating…' : 'Create group'}
            </button>
          </form>
        </div>
      </DataGate>
    </div>
  )
}

export default CreateGroupPage
