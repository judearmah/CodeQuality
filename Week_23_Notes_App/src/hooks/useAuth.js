import { useContext } from 'react'
import { AuthContext } from '../context/AuthContextObject'

function useAuth() {
  const authContext = useContext(AuthContext)
  if (authContext === null) {
    throw new Error('useAuth must be used inside <AuthProvider>. Wrap your app in main.jsx.')
  }
  return authContext
}

export default useAuth
