import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const NAV_LINKS = {
  ROLE_SUPER_ADMIN: [
    { to: '/admin/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
    { to: '/admin/users', icon: 'bi-people-fill', label: 'User Management' },
  ],
  ROLE_MANAGER: [
    { to: '/manager/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
    { to: '/manager/tasks', icon: 'bi-kanban-fill', label: 'Tasks' },
    { to: '/manager/requests', icon: 'bi-bell-fill', label: 'Pending Requests' },
    { to: '/manager/team', icon: 'bi-person-lines-fill', label: 'Team' },
  ],
  ROLE_DEVELOPER: [
    { to: '/dev/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
    { to: '/dev/tasks', icon: 'bi-list-task', label: 'My Tasks' },
    { to: '/dev/requests', icon: 'bi-arrow-left-right', label: 'Delegate / Drop' },
    { to: '/dev/priority', icon: 'bi-flag-fill', label: 'Priority Override' },
  ],
}

const ROLE_LABEL = {
  ROLE_SUPER_ADMIN: 'Admin',
  ROLE_MANAGER: 'Manager',
  ROLE_DEVELOPER: 'Developer',
}

export default function Layout({ children, title }) {
  const { role, user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const links = NAV_LINKS[role] || []

  return (
    <>
      <div className="d-flex layout-root">
        {open && (
          <div
            className="mobile-backdrop d-md-none"
            onClick={() => setOpen(false)}
          />
        )}

        {/* Sidebar */}
        <nav className={`sidebar ${open ? 'open' : 'd-none d-md-flex'}`}>
          <div className="sidebar-brand">
            Daily<span>Task</span>
          </div>

          <div className="sidebar-user">
            <div className="fw-semibold small">{user?.username}</div>
            <div className="sidebar-role">{ROLE_LABEL[role]}</div>
          </div>

          <ul className="nav flex-column flex-fill list-unstyled px-2">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `nav-link sidebar-link ${isActive ? 'active' : ''}`
                  }
                >
                  <i className={`bi ${l.icon} me-2`} />
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="px-2 pb-2">
            <button
              className="nav-link sidebar-link logout-btn w-100 text-start border-0 bg-transparent"
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              <i className="bi bi-box-arrow-left me-2" />
              Logout
            </button>
          </div>
        </nav>

        {/* Main */}
        <div className="main-content flex-fill">
          <div className="topbar">
            <button
              className="btn btn-sm btn-light d-md-none"
              onClick={() => setOpen(true)}
            >
              <i className="bi bi-list fs-5" />
            </button>
            <strong className="page-title">{title}</strong>
          </div>

          <div className="page-content">{children}</div>
        </div>
      </div>

      {/* ✅ Minimal Original Theme Styling */}
      <style>{`
        :root {
          --blue: #27235c;
          --purple: #97247e;
          --red: #e01950;
          --white: #ffffff;
        }

        .layout-root {
          min-height: 100vh;
          background: #f5f6fa;
        }

        /* Sidebar */
        .sidebar {
          width: 220px;
          background: var(--blue);
          color: var(--white);
          position: fixed;
          inset: 0 auto 0 0;
          display: flex;
          flex-direction: column;
          z-index: 1030;
        }

        .sidebar-brand {
          padding: 1rem;
          font-weight: 600;
          font-size: 1rem;
        }

        .sidebar-brand span {
          color: var(--purple);
        }

        .sidebar-user {
          padding: 0.75rem 1rem;
          border-bottom: 1px solid rgba(255,255,255,0.2);
        }

        .sidebar-role {
          font-size: 0.7rem;
          opacity: 0.7;
        }

        .sidebar-link {
          color: rgba(255,255,255,0.9);
          font-size: 0.85rem;
          padding: 0.45rem 0.7rem;
          border-radius: 4px;
        }

        .sidebar-link:hover {
          background: rgba(255,255,255,0.12);
        }

        .sidebar-link.active {
          background: var(--white);
          color: var(--blue);
          font-weight: 600;
        }

        .logout-btn {
          color: var(--red);
        }

        /* Main */
        .main-content {
          margin-left: 220px;
          width: 100%;
        }

        @media (max-width: 768px) {
          .main-content {
            margin-left: 0;
          }
        }

        /* Topbar */
        .topbar {
          height: 48px;
          background: var(--white);
          padding: 0 1rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          border-bottom: 1px solid #e5e5e5;
        }

        .page-title {
          color: var(--blue);
          font-size: 0.95rem;
        }

        .page-content {
          padding: 1rem;
        }

        /* Mobile backdrop */
        .mobile-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.35);
          z-index: 1029;
        }
      `}</style>
    </>
  )
}