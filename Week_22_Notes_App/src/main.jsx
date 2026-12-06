import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { NotesProvider } from './context/NotesContext'
import { TeamAuthProvider } from './context/TeamAuthContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <TeamAuthProvider>
          <NotesProvider>
            <App />
          </NotesProvider>
        </TeamAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
