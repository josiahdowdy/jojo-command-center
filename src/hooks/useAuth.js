import { useState, useCallback } from 'react'

const AUTH_KEY = 'jojo_auth'
const AUTH_PASSWORD = import.meta.env.VITE_CC_PASSWORD

export default function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem(AUTH_KEY) === 'authenticated'
  )

  const login = useCallback((password) => {
    if (password === AUTH_PASSWORD) {
      localStorage.setItem(AUTH_KEY, 'authenticated')
      setIsAuthenticated(true)
      return true
    }
    return false
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_KEY)
    setIsAuthenticated(false)
  }, [])

  return { isAuthenticated, login, logout }
}
