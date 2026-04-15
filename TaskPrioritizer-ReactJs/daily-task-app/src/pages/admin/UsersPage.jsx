import { useEffect, useState } from 'react'
import Layout from '../../components/Layout.jsx'
import api from '../../api/axios.js'

const ROLE_COLOR = {
  ROLE_SUPER_ADMIN: '#e01950',
  ROLE_MANAGER: '#97247e',
  ROLE_DEVELOPER: '#27235c'
}

const ROLE_LABEL = {
  ROLE_SUPER_ADMIN: 'Admin',
  ROLE_MANAGER: 'Manager',
  ROLE_DEVELOPER: 'Developer'
}

export default function UsersPage () {
  const [users, setUsers] = useState([])
  const [confirmUser, setConfirmUser] = useState(null)
  const [actionMsg, setActionMsg] = useState(null)

  // Create user state
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [roleName, setRoleName] = useState('ROLE_MANAGER')
  const [createMsg, setCreateMsg] = useState(null)
  const [createLoading, setCreateLoading] = useState(false)

  // Validation errors
  const [usernameError, setUsernameError] = useState(null)
  const [emailError, setEmailError] = useState(null)

  const loadUsers = async () => {
    try {
      const r = await api.get('/admin/users')
      setUsers(r.data || [])
    } catch (err) {
      console.error('Failed to load users', err.response?.data)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  /* ✅ VALIDATIONS */

  // Username: letters + numbers, must contain at least one letter
  const isValidUsername = v =>
    /^[A-Za-z0-9]+$/.test(v) && /[A-Za-z]/.test(v)

  /**
   * ✅ FINAL Email Validation
   * Allows normal gmail and other domains.
   * Blocks malformed / chained domains only.
   */
const isValidEmail = (v) =>
  /^[A-Za-z0-9]+(\.[A-Za-z0-9]+)*@[A-Za-z0-9]+(\.(com|in|net|org|edu)|\.(co|org)\.(in))$/.test(v)

  /* ───────── Create User ───────── */

  const handleCreate = async e => {
    e.preventDefault()

    setUsernameError(null)
    setEmailError(null)
    setCreateMsg(null)

    if (!isValidUsername(username)) {
      setUsernameError(
        'Username must contain letters and may include numbers (numbers-only is not allowed).'
      )
      return
    }

    if (!isValidEmail(email)) {
      setEmailError('Please enter a valid email address.')
      return
    }

    setCreateLoading(true)

    try {
      await api.post('/admin/users', { username, email, roleName })

      setCreateMsg({
        type: 'success',
        text: `User "${username}" created. Credentials sent to ${email}.`
      })

      setUsername('')
      setEmail('')
      setRoleName('ROLE_MANAGER')
      loadUsers()
    } catch (err) {
      const data = err.response?.data
      if (data?.error) {
        if (data.error.toLowerCase().includes('username')) {
          setUsernameError(data.error)
          return
        }
        if (data.error.toLowerCase().includes('email')) {
          setEmailError(data.error)
          return
        }
      }
      setCreateMsg({ type: 'danger', text: 'Failed to create user.' })
    } finally {
      setCreateLoading(false)
    }
  }

  /* ───────── Enable / Disable User ───────── */

  const handleToggle = async () => {
    try {
      const r = await api.patch(`/admin/users/${confirmUser.id}/enable`)
      setActionMsg({
        type: 'success',
        text: `User "${r.data.username}" ${
          r.data.enabled ? 'enabled' : 'disabled'
        }.`
      })
      loadUsers()
    } catch (err) {
      setActionMsg({
        type: 'danger',
        text: err.response?.data?.error || 'Action failed.'
      })
    } finally {
      setConfirmUser(null)
    }
  }

  return (
    <Layout title="User Management">
      <h5 className="page-title">
        <i className="bi bi-people-fill me-2" /> User Management
      </h5>

      {actionMsg && (
        <div className={`alert alert-${actionMsg.type} py-2`}>
          {actionMsg.text}
          <button className="btn-close" onClick={() => setActionMsg(null)} />
        </div>
      )}

      <div className="row g-4">
        {/* Create User */}
        <div className="col-lg-4">
          <div className="card shadow-sm h-100">
            <div
              className="card-header text-white fw-bold"
              style={{ background: '#27235c' }}
            >
              Create User
            </div>

            <div className="card-body">
              {createMsg && (
                <div className={`alert alert-${createMsg.type} py-2`}>
                  {createMsg.text}
                </div>
              )}

              <form onSubmit={handleCreate}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Username</label>
                  <input
                    className={`form-control ${usernameError ? 'is-invalid' : ''}`}
                    value={username}
                    onChange={e => {
                      setUsername(e.target.value)
                      setUsernameError(null)
                    }}
                  />
                  {usernameError && (
                    <div className="invalid-feedback d-block">
                      {usernameError}
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Email</label>
                  <input
                    className={`form-control ${emailError ? 'is-invalid' : ''}`}
                    value={email}
                    onChange={e => {
                      setEmail(e.target.value)
                      setEmailError(null)
                    }}
                  />
                  {emailError && (
                    <div className="invalid-feedback d-block">
                      {emailError}
                    </div>
                  )}
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">Role</label>
                  <select
                    className="form-select"
                    value={roleName}
                    onChange={e => setRoleName(e.target.value)}
                  >
                    <option value="ROLE_MANAGER">Manager</option>
                    <option value="ROLE_DEVELOPER">Developer</option>
                  </select>
                </div>

                <button
                  className="btn btn-primary w-100"
                  disabled={createLoading}
                >
                  {createLoading ? 'Creating...' : 'Create User'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="col-lg-8">
          <div className="card shadow-sm">
            <div
              className="card-header text-white"
              style={{ background: '#97247e' }}
            >
              All Users
            </div>

            <table className="table mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => {
                  const role = u.roles?.[0]?.name
                  const isAdmin = role === 'ROLE_SUPER_ADMIN'

                  return (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.username}</td>
                      <td>{u.email}</td>
                      <td>
                        <span
                          className="badge text-white"
                          style={{ background: ROLE_COLOR[role] }}
                        >
                          {ROLE_LABEL[role]}
                        </span>
                      </td>
                      <td>
                        <span className={`badge bg-${u.enabled ? 'success' : 'danger'}`}>
                          {u.enabled ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td>
                        <button
                          className={`btn btn-sm btn-outline-${
                            u.enabled ? 'danger' : 'success'
                          }`}
                          disabled={isAdmin}
                          onClick={() => !isAdmin && setConfirmUser(u)}
                        >
                          {u.enabled ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Confirm Popup */}
      {confirmUser && (
        <>
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.5)',
              zIndex: 1050
            }}
            onClick={() => setConfirmUser(null)}
          />

          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1051,
              maxWidth: '400px',
              width: '100%'
            }}
          >
            <div className="card shadow-lg">
              <div className="card-body p-4 text-center">
                <h6 className="fw-bold mb-3">
                  {confirmUser.enabled ? 'Disable' : 'Enable'} {confirmUser.username}?
                </h6>
                <div className="d-flex gap-2 justify-content-center mt-3">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setConfirmUser(null)}
                  >
                    Cancel
                  </button>
                  <button
                    className={`btn btn-${confirmUser.enabled ? 'danger' : 'success'}`}
                    onClick={handleToggle}
                  >
                    Confirm
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </Layout>
  )
}
