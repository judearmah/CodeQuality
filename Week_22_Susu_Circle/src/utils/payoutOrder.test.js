import assert from 'node:assert/strict'
import test from 'node:test'
import { addRoundToDate, getPayoutOrder } from './payoutOrder.js'

test('builds weekly payout order with pot and 7-day intervals', () => {
  const group = {
    id: 1,
    name: 'Family Circle',
    amount: 100,
    frequency: 'weekly',
    startDate: '2026-09-01',
    members: [
      { id: 1, name: 'Ama Mensah' },
      { id: 2, name: 'Kofi Boateng' },
      { id: 3, name: 'Akosua Owusu' },
    ],
  }

  assert.deepEqual(getPayoutOrder(group), [
    { position: 1, memberId: 1, memberName: 'Ama Mensah', payoutDate: '2026-09-01', payoutAmount: 300 },
    { position: 2, memberId: 2, memberName: 'Kofi Boateng', payoutDate: '2026-09-08', payoutAmount: 300 },
    { position: 3, memberId: 3, memberName: 'Akosua Owusu', payoutDate: '2026-09-15', payoutAmount: 300 },
  ])
})

test('clamps monthly payout dates to the end of shorter months', () => {
  const group = {
    id: 2,
    name: 'Month-End Savers',
    amount: 500,
    frequency: 'monthly',
    startDate: '2026-01-31',
    members: [
      { id: 10, name: 'Kwame Darko' },
      { id: 11, name: 'Abena Sarpong' },
      { id: 12, name: 'Kojo Appiah' },
    ],
  }

  const dates = getPayoutOrder(group).map((entry) => entry.payoutDate)
  assert.deepEqual(dates, ['2026-01-31', '2026-02-28', '2026-03-31'])
  assert.equal(addRoundToDate('2024-01-31', 'monthly', 1), '2024-02-29')
})

test('handles empty members and odd invalid inputs safely without throwing', () => {
  assert.deepEqual(getPayoutOrder(null), [])
  assert.deepEqual(getPayoutOrder({ amount: 100, frequency: 'weekly', startDate: '2026-09-01', members: [] }), [])

  const oddGroup = {
    id: 99,
    amount: -50,
    frequency: 'daily',
    startDate: '2026-02-30',
    members: [{ id: 1, name: '   ' }],
  }

  assert.deepEqual(getPayoutOrder(oddGroup), [
    { position: 1, memberId: 1, memberName: 'Unnamed member', payoutDate: null, payoutAmount: 0 },
  ])
})
