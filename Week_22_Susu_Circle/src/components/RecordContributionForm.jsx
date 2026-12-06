import { useState } from 'react'
import Field from './Field'
import useForm from '../hooks/useForm'
import { formatAmount } from '../utils/totals'
import { todayISO } from '../utils/dates'
import { validateContribution } from '../utils/validation'

function RecordContributionForm({ group, saving, onRecord }) {
  const [recorded, setRecorded] = useState('')
  const { members } = group

  const initialValues = { memberId: '', amount: String(group.amount), date: todayISO() }

  async function recordContribution(values) {
    const member = members.find((item) => String(item._id) === values.memberId)
    const amount = Number(values.amount)
    setRecorded('')
    const ok = await onRecord(group._id, {
      memberId: member._id,
      memberName: member.name,
      amount,
      date: values.date,
    })
    if (ok) setRecorded(`Recorded ${formatAmount(amount)} from ${member.name}.`)
    return ok
  }

  const { values, errors, handleChange, handleSubmit } = useForm(
    initialValues,
    validateContribution,
    recordContribution,
  )

  return (
    <section
      aria-labelledby="record-title"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 id="record-title" className="text-xl font-semibold text-slate-900">
        Record a contribution
      </h2>

      {members.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">Add a member to this group before recording a contribution.</p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <Field
            id="contribution-member"
            name="memberId"
            label="Member"
            as="select"
            value={values.memberId}
            onChange={handleChange}
            error={errors.memberId}
          >
            <option value="">Choose a member</option>
            {members.map((member) => (
              <option key={member._id} value={String(member._id)}>
                {member.name}
              </option>
            ))}
          </Field>
          <Field
            id="contribution-amount"
            name="amount"
            label="Amount (GH₵)"
            type="number"
            inputMode="decimal"
            step="0.01"
            value={values.amount}
            onChange={handleChange}
            error={errors.amount}
          />
          <Field
            id="contribution-date"
            name="date"
            label="Date paid"
            type="date"
            value={values.date}
            onChange={handleChange}
            error={errors.date}
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Record contribution'}
          </button>
          {recorded && (
            <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              {recorded}
            </p>
          )}
        </form>
      )}
    </section>
  )
}

export default RecordContributionForm
