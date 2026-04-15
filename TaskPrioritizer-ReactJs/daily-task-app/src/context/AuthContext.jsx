import { createContext, useContext, useState } from 'react'
 
const AuthContext = createContext(null)
 
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [role,  setRole]  = useState(() => localStorage.getItem('role'))
  const [user,  setUser]  = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })
 
  // Called after successful login — data comes from backend
  const login = (data) => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('role',  data.role)
    localStorage.setItem('user',  JSON.stringify({ username: data.username, email: data.email }))
    setToken(data.token)
    setRole(data.role)
    setUser({ username: data.username, email: data.email })
  }
 
  const logout = () => {
    localStorage.clear()
    setToken(null); setRole(null); setUser(null)
  }
 
  return (
    <AuthContext.Provider value={{ token, role, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
 
export const useAuth = () => useContext(AuthContext)