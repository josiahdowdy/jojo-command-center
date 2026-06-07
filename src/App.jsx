import { useState } from 'react'
import useAuth from './hooks/useAuth'
import Navbar from './components/Navbar'
import LoginModal from './components/LoginModal'
import PublicHome from './pages/PublicHome'
import CommandCenter from './pages/CommandCenter'

export default function App() {
  const { isAuthenticated, login, logout } = useAuth()
  const [showModal, setShowModal] = useState(false)

  const handleLogin = (password) => {
    const success = login(password)
    if (success) setShowModal(false)
    return success
  }

  return (
    <>
      {/* Film grain overlay */}
      <div className="grain-overlay" aria-hidden="true" />

      {isAuthenticated ? (
        <CommandCenter onLogout={logout} />
      ) : (
        <>
          <Navbar onLoginClick={() => setShowModal(true)} />
          <PublicHome />
        </>
      )}

      {showModal && (
        <LoginModal
          onClose={() => setShowModal(false)}
          onLogin={handleLogin}
        />
      )}
    </>
  )
}
