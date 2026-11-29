import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Chat from './pages/Chat'

// Only logged-in users can see the chat.
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="center">Loading...</p>
  return user ? children : <Navigate to="/login" replace />
}

// Logged-in users skip the login and register pages.
function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="center">Loading...</p>
  return user ? <Navigate to="/" replace /> : children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
