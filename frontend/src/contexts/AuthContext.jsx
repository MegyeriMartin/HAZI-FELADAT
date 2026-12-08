import { createContext, useContext, useEffect, useState } from 'react'
import api, { setAccessToken } from '../api/axiosInstance'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [accessToken, setCurrentAccessToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const handleToken = (event) => setCurrentAccessToken(event.detail)
    const handleUnauthorized = () => {
      setUser(null)
      setCurrentAccessToken(null)
    }
    window.addEventListener('auth:token', handleToken)
    window.addEventListener('auth:unauthorized', handleUnauthorized)

    api.get('/api/users/profil')
      .then(({ data }) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))

    return () => {
      window.removeEventListener('auth:token', handleToken)
      window.removeEventListener('auth:unauthorized', handleUnauthorized)
    }
  }, [])

  const login = async (credentials) => {
    const { data } = await api.post('/api/auth/login', credentials)
    setAccessToken(data.accessToken)
    setUser(data.user)
  }

  const logout = async () => {
    try {
      await api.post('/api/auth/logout')
    } finally {
      setAccessToken(null)
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
