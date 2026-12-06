import { useContext } from 'react'
import { TeamAuthContext } from '../context/TeamAuthContextObject'

function useTeamAuth() {
  const context = useContext(TeamAuthContext)
  if (!context) {
    throw new Error('useTeamAuth must be used inside a TeamAuthProvider')
  }
  return context
}

export default useTeamAuth
