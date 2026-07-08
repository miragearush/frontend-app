import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'
import { setUnauthorizedHandler, setForbiddenHandler, TOKEN_KEY } from '../api/client.js'
import { AuthContext } from './AuthContext.jsx'

const USER_KEY = 'ta.user'

export default function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(USER_KEY)
    return stored ? JSON.parse(stored) : null
  })
  const loading = false

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }, [])

  // ...existing loginWith, updateUser code...
  const loginWith = useCallback(async (data) => {
    const jwt = data.idToken || data.token
    localStorage.setItem(TOKEN_KEY, jwt)
    let userId = data.userId
    if (!userId && jwt) {
      try {
        const payload = JSON.parse(atob(jwt.split('.')[1]))
        userId = payload.sub
      } catch { /* ignore */ }
    }
    const userData = {
      id: userId,
      userName: data.userName || `${data.firstName || ''} ${data.lastName || ''}`.trim(),
      email: data.email,
      role: data.role,
    }
    localStorage.setItem(USER_KEY, JSON.stringify(userData))
    setToken(jwt)
    setUser(userData)
  }, [])

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const updated = { ...prev, ...updates }
      localStorage.setItem(USER_KEY, JSON.stringify(updated))
      return updated
    })
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => logout())
    setForbiddenHandler(() => {
      // User has been blocked while logged in - redirect to suspended page
      navigate('/suspended', { replace: true })
    })
    return () => {
      setUnauthorizedHandler(null)
      setForbiddenHandler(null)
    }
  }, [logout, navigate])

  const contextValue = useMemo(() => ({ user, token, loading, loginWith, logout, updateUser }), [user, token, loading, loginWith, logout, updateUser])

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
}
