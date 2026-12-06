import { Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import ProtectedRoute from './components/ProtectedRoute'
import TeamProtectedRoute from './components/TeamProtectedRoute'
import NotesPage from './pages/NotesPage'
import PinnedPage from './pages/PinnedPage'
import NoteDetail from './pages/NoteDetail'
import EditNotePage from './pages/EditNotePage'
import LoginPage from './pages/LoginPage'
import TeamPage from './pages/TeamPage'
import TeamLoginPage from './pages/TeamLoginPage'
import TeamPersonFormPage from './pages/TeamPersonFormPage'
import NotFound from './pages/NotFound'

function App() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 md:px-6 md:py-10">
        <Routes>
          <Route path="/login" element={<LoginPage initialMode="login" />} />
          <Route path="/register" element={<LoginPage initialMode="register" />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<NotesPage />} />
            <Route path="/pinned" element={<PinnedPage />} />
            <Route path="/note/:id" element={<NoteDetail />} />
            <Route path="/note/:id/edit" element={<EditNotePage />} />
          </Route>

          <Route path="/team/login" element={<TeamLoginPage initialMode="login" />} />
          <Route path="/team/register" element={<TeamLoginPage initialMode="register" />} />

          <Route element={<TeamProtectedRoute />}>
            <Route path="/team" element={<TeamPage />} />
          </Route>

          <Route element={<TeamProtectedRoute requireAdmin />}>
            <Route path="/team/new" element={<TeamPersonFormPage />} />
            <Route path="/team/:id/edit" element={<TeamPersonFormPage />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
