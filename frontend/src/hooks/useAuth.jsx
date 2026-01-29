import { useState, useEffect, createContext, useContext } from 'react'
import axios from 'axios'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = sessionStorage.getItem('token')
    const userData = sessionStorage.getItem('user')
    
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      setUser(JSON.parse(userData))
    }
    setLoading(false)
  }, [])

  // Clear session when browser is closed
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Clear session when browser is closed (not when tab is refreshed)
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')
    }

    const handleVisibilityChange = () => {
      // Clear session when page is hidden (browser closed, tab closed)
      if (document.visibilityState === 'hidden') {
        // Add a small delay to distinguish between tab switching and browser closing
        setTimeout(() => {
          if (document.visibilityState === 'hidden') {
            sessionStorage.removeItem('token')
            sessionStorage.removeItem('user')
          }
        }, 1000)
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  // Auto-logout after 30 minutes of inactivity
  useEffect(() => {
    let timeoutId

    const resetTimer = () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => {
        logout()
        window.location.href = '/login'
      }, 30 * 60 * 1000) // 30 minutes
    }

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click']
    
    if (user) {
      events.forEach(event => {
        window.addEventListener(event, resetTimer)
      })
      resetTimer() // Start timer on user login
    }

    return () => {
      clearTimeout(timeoutId)
      events.forEach(event => {
        window.removeEventListener(event, resetTimer)
      })
    }
  }, [user])

  const verifyToken = async () => {
    try {
      const response = await axios.get('/api/dashboard/stats')
      // Dashboard doesn't return user data, so we just verify the token is valid
      setLoading(false)
    } catch (error) {
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')
      delete axios.defaults.headers.common['Authorization']
      setLoading(false)
    }
  }

  const login = async (username, password) => {
    try {
      const response = await axios.post('/api/login', { username, password })
      const { access_token, user } = response.data
      
      sessionStorage.setItem('token', access_token)
      sessionStorage.setItem('user', JSON.stringify(user))
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
      setUser(user)
      
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Login failed' 
      }
    }
  }

  const signup = async (username, email, password) => {
    try {
      const response = await axios.post('/api/register', { username, email, password })
      const { access_token, user } = response.data
      
      sessionStorage.setItem('token', access_token)
      sessionStorage.setItem('user', JSON.stringify(user))
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
      setUser(user)
      
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Signup failed' 
      }
    }
  }

  const logout = () => {
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')
    delete axios.defaults.headers.common['Authorization']
    setUser(null)
  }

  const value = {
    user,
    loading,
    login,
    signup,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
