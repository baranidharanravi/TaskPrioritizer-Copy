import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
 
export default function RoleRoute({ allowed }) {
  const { role } = useAuth()
  return allowed.includes(role) ? <Outlet /> : <Navigate to="/login" replace />
}