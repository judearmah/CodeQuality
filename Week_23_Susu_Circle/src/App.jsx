import { useEffect, useMemo, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import RequestStatus from './components/RequestStatus'
import Home from './pages/Home'
import GroupsPage from './pages/GroupsPage'
import MyGroupsPage from './pages/MyGroupsPage'
import GroupPage from './pages/GroupPage'
import CreateGroupPage from './pages/CreateGroupPage'
import LoginPage from './pages/LoginPage'
import NotFound from './pages/NotFound'
import api, { clearStoredAuth, getErrorMessage, getStoredAuth, setStoredAuth } from './api'
import useFetch from './hooks/useFetch'

const IDLE = { state: 'idle', message: '' }

function App() {
  // READ: three lists, each loaded from the Express API with useFetch.
  const groupsRequest = useFetch('/groups?limit=50', {
    groups: [],
    total: 0,
    page: 1,
    limit: 50,
    totalPages: 1,
  })
  const membersRequest = useFetch('/members')
  const contributionsRequest = useFetch('/contributions')

  const groupRows = useMemo(() => groupsRequest.data?.groups ?? [], [groupsRequest.data])
  const setGroupRows = (updater) => {
    groupsRequest.setData((current) => {
      const prevRows = current?.groups ?? []
      const nextRows = typeof updater === 'function' ? updater(prevRows) : updater
      return { ...(current ?? {}), groups: nextRows }
    })
  }
  const { data: members, setData: setMembers } = membersRequest
  const { data: contributions, setData: setContributions } = contributionsRequest

  const loading = groupsRequest.loading || membersRequest.loading || contributionsRequest.loading
  const error = groupsRequest.error || membersRequest.error || contributionsRequest.error
  const status = error ? 'error' : loading ? 'loading' : 'ready'

  function retry() {
    groupsRequest.refetch()
    membersRequest.refetch()
    contributionsRequest.refetch()
  }

  // The server stores groups, members and contributions separately. The pages work with
  // groups that carry their own members and contributions, so they are joined here.
  const groups = useMemo(
    () =>
      groupRows.map((group) => ({
        ...group,
        members: members.filter((member) => member.groupId === group._id),
        contributions: contributions.filter((contribution) => contribution.groupId === group._id),
      })),
    [groupRows, members, contributions],
  )

  // The latest create, update or delete request: idle, saving, saved or error.
  const [request, setRequest] = useState(IDLE)
  const saving = request.state === 'saving'

  // A "Saved" message clears itself after a moment.
  useEffect(() => {
    if (request.state !== 'saved') return undefined
    const timer = setTimeout(() => setRequest(IDLE), 2500)
    return () => clearTimeout(timer)
  }, [request])

  // Runs one write request with async/await. It shows a saving message, then saved or an
  // error. It returns { ok: true, value } or { ok: false } so callers know what happened.
  async function save(savingMessage, savedMessage, action) {
    setRequest({ state: 'saving', message: savingMessage })
    try {
      const value = await action()
      setRequest({ state: 'saved', message: savedMessage })
      return { ok: true, value }
    } catch (caught) {
      setRequest({ state: 'error', message: `Could not save: ${getErrorMessage(caught)}` })
      return { ok: false }
    }
  }

  // CREATE: posts a new group. Returns its _id so the form can open its page, or null.
  async function addGroup({ name, amount, frequency, startDate }) {
    const result = await save('Creating group…', 'Group created.', async () => {
      const response = await api.post('/groups', { name, amount, frequency, startDate })
      setGroupRows((current) => [...current, response.data])
      return response.data
    })
    return result.ok ? result.value._id : null
  }

  // CREATE: posts a new member. Returns true when it worked.
  async function addMember(groupId, name) {
    const result = await save('Adding member…', 'Member added.', async () => {
      const response = await api.post('/members', { groupId, name, paid: false })
      setMembers((current) => [...current, response.data])
    })
    return result.ok
  }

  // CREATE + UPDATE: posts the contribution, then patches the member to paid.
  async function addContribution(groupId, { memberId, memberName, amount, date }) {
    const result = await save('Saving contribution…', 'Contribution saved.', async () => {
      const created = await api.post('/contributions', { groupId, memberId, memberName, amount, date })
      setContributions((current) => [...current, created.data])

      const member = members.find((item) => item._id === memberId)
      if (member && !member.paid) {
        const updated = await api.patch(`/members/${memberId}`, { paid: true })
        setMembers((current) => current.map((item) => (item._id === memberId ? updated.data : item)))
      }
    })
    if (!result.ok) retry() // The contribution may have saved without the member update: resync.
    return result.ok
  }

  // UPDATE: patches only the paid field of one member.
  async function togglePaid(member) {
    const nextPaid = !member.paid
    await save(
      `Marking ${member.name} as ${nextPaid ? 'paid' : 'pending'}…`,
      `${member.name} is now ${nextPaid ? 'paid' : 'pending'}.`,
      async () => {
        const response = await api.patch(`/members/${member._id}`, { paid: nextPaid })
        setMembers((current) => current.map((item) => (item._id === member._id ? response.data : item)))
      },
    )
  }

  // DELETE: removes one member. Their past contributions stay in the history.
  async function removeMember(member) {
    await save(`Removing ${member.name}…`, `${member.name} was removed.`, async () => {
      await api.delete(`/members/${member._id}`)
      setMembers((current) => current.filter((item) => item._id !== member._id))
    })
  }

  // DELETE: removes a group together with its members and contributions.
  async function removeGroup(group) {
    const result = await save(`Deleting ${group.name}…`, `${group.name} was deleted.`, async () => {
      await api.delete(`/groups/${group._id}`)
      setMembers((current) => current.filter((item) => item.groupId !== group._id))
      setContributions((current) => current.filter((item) => item.groupId !== group._id))
      setGroupRows((current) => current.filter((item) => item._id !== group._id))
    })
    if (!result.ok) retry() // Some deletes may have gone through: reload so the page matches the server.
    return result.ok
  }

  // Authenticated member ({ token, user }) persisted in localStorage.
  const [auth, setAuth] = useState(() => getStoredAuth())

  function handleAuthSuccess(nextAuth) {
    setStoredAuth(nextAuth)
    setAuth(nextAuth)
  }

  function handleLogout() {
    clearStoredAuth()
    setAuth(null)
  }

  const data = { groups, status, error, onRetry: retry, saving, user: auth?.user ?? null }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Header user={auth?.user ?? null} onLogout={handleLogout} />
      <main className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-10">
        <Routes>
          <Route path="/" element={<Home {...data} />} />
          <Route path="/login" element={<LoginPage onAuthSuccess={handleAuthSuccess} />} />
          <Route
            path="/groups"
            element={<GroupsPage {...data} members={members} contributions={contributions} />}
          />
          <Route
            path="/groups/mine"
            element={<MyGroupsPage {...data} members={members} contributions={contributions} />}
          />
          <Route path="/groups/new" element={<CreateGroupPage {...data} onAddGroup={addGroup} />} />
          <Route
            path="/groups/:id"
            element={
              <GroupPage
                {...data}
                onTogglePaid={togglePaid}
                onAddMember={addMember}
                onRemoveMember={removeMember}
                onRemoveGroup={removeGroup}
                onRecordContribution={addContribution}
              />
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <RequestStatus request={request} onDismiss={() => setRequest(IDLE)} />
    </div>
  )
}

export default App
