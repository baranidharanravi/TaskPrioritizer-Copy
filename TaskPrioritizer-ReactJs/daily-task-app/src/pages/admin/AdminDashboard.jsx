import { useEffect, useState } from 'react'
import Layout from '../../components/Layout.jsx'
import api from '../../api/axios.js'
 
export default function AdminDashboard() {
  const [users, setUsers] = useState([])
 
  useEffect(() => {
    api.get('/admin/users').then(r => setUsers(r.data)).catch(() => {})
  }, [])
 
  const total    = users.length
  const managers = users.filter(u => u.roles?.[0]?.name === 'ROLE_MANAGER').length
  const devs     = users.filter(u => u.roles?.[0]?.name === 'ROLE_DEVELOPER').length
  const active   = users.filter(u => u.enabled).length
  const disabled = users.filter(u => !u.enabled).length
  const pending  = users.filter(u => u.firstLogin).length   // firstLogin from backend
 
  const stats = [
    { label:'Total Users',   value:total,    color:'#27235c', icon:'bi-people-fill'       },
    { label:'Managers',      value:managers, color:'#97247e', icon:'bi-person-badge'       },
    { label:'Developers',    value:devs,     color:'#0ea5e9', icon:'bi-code-slash'         },
    { label:'Active',        value:active,   color:'#198754', icon:'bi-check-circle-fill'  },
    { label:'InActive',      value:disabled, color:'#e01950', icon:'bi-slash-circle'       },
    { label:'Pending Reset', value:pending,  color:'#f59e0b', icon:'bi-hourglass-split'    },
  ]
 
  return (
    <Layout title="Admin Dashboard">
      <h5 className="page-title"><i className="bi bi-speedometer2 me-2" />Dashboard</h5>
 
      <div className="row g-3 mb-4">
        {stats.map(s => (
          <div className="col-6 col-md-4 col-xl-2" key={s.label}>
            <div className="stat-card" style={{ borderLeftColor:s.color }}>
              <div className="text-muted" style={{ fontSize:'0.78rem' }}>{s.label}</div>
              <div className="stat-val mt-1" style={{ color:s.color }}>{s.value}</div>
              <i className={`bi ${s.icon}`} style={{ color:s.color }} />
            </div>
          </div>
        ))}
      </div>
 
      <div className="row g-4">
        <div className="col-md-6">
          <div className="bg-white rounded-3 p-4 shadow-sm">
            <h6 className="fw-bold mb-3" style={{ color:'#27235c' }}>Role Distribution</h6>
            {[['Managers','#97247e',managers],['Developers','#0ea5e9',devs]].map(([l,c,v]) => (
              <div className="mb-3" key={l}>
                <div className="d-flex justify-content-between small mb-1">
                  <span style={{ color:c, fontWeight:500 }}>{l}</span>
                  <span className="text-muted">{v} / {total}</span>
                </div>
                <div className="prod-bar">
                  <div className="prod-fill" style={{ width:total?`${(v/total)*100}%`:'0%', background:c }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-md-6">
          <div className="bg-white rounded-3 p-4 shadow-sm">
            <h6 className="fw-bold mb-3" style={{ color:'#27235c' }}>Account Status</h6>
            {[['Active','#198754',active],['Pending Reset','#f59e0b',pending],['Disabled','#e01950',disabled]].map(([l,c,v]) => (
              <div className="mb-3" key={l}>
                <div className="d-flex justify-content-between small mb-1">
                  <span style={{ color:c, fontWeight:500 }}>{l}</span>
                  <span className="text-muted">{v}</span>
                </div>
                <div className="prod-bar">
                  <div className="prod-fill" style={{ width:total?`${(v/total)*100}%`:'0%', background:c }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}
 