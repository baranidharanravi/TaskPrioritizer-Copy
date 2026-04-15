import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
 
const HOME = {
  ROLE_SUPER_ADMIN: '/admin/dashboard',
  ROLE_MANAGER:     '/manager/dashboard',
  ROLE_DEVELOPER:   '/dev/dashboard',
}
 
export default function NotFound() {
  const { role } = useAuth()
  const navigate  = useNavigate()
 
  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      background:'linear-gradient(135deg,#27235c 0%,#97247e 60%,#e01950 100%)',
    }}>
      <div className="text-center text-white px-3">
        <div style={{ fontSize:'6rem', fontWeight:800, opacity:0.25, lineHeight:1 }}>404</div>
        <h3 className="fw-bold mt-2">Page Not Found</h3>
        <p style={{ opacity:0.7, marginBottom:'2rem' }}>
          The page you're looking for doesn't exist or you don't have access.
        </p>
        <button className="btn btn-light fw-semibold px-4 py-2" style={{ borderRadius:'30px' }}
          onClick={() => navigate(role ? HOME[role] : '/login')}>
          <i className="bi bi-house-fill me-2" />
          {role ? 'Back to Dashboard' : 'Go to Login'}
        </button>
      </div>
    </div>
  )
}
 