import { useState } from 'react'
import api from '../api/axios.js'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
const HOME = {
  ROLE_SUPER_ADMIN: '/admin/dashboard',
  ROLE_MANAGER: '/manager/dashboard',
  ROLE_DEVELOPER: '/dev/dashboard',
}

export default function LoginPage() {
  const [usernameOrEmail, setUsernameOrEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState('')

  // field-level validation states
  const [usernameError, setUsernameError] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const [showReset, setShowReset] = useState(false)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPwd, setConfirmNewPwd] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [resetError, setResetError] = useState('')
  const [resetSuccess, setResetSuccess] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()

    setLoginError('')
    setUsernameError('')
    setPasswordError('')

    if (!usernameOrEmail.trim()) {
      setUsernameError('Username or Email is required')
      return
    }

    if (!password) {
      setPasswordError('Password is required')
      return
    }

    setLoginLoading(true)

    try {
      const res = await api.post('/auth/login', { usernameOrEmail, password })

      if (res.data.firstLogin) {
        setShowReset(true)
      } else {
        login(res.data)
        navigate(HOME[res.data.role] || '/login')
      }
    } catch (err) {
      // ✅ ONLY CHANGE: read backend "error" instead of "message"
      const errorMsg = err.response?.data?.error?.toLowerCase() || ''

      if (errorMsg.includes('disabled')) {
        setLoginError('Account is disabled. Contact admin.')
      } else if (errorMsg.includes('username') || errorMsg.includes('email')) {
        setUsernameError('Username or Email is invalid')
      } else if (errorMsg.includes('password')) {
        setPasswordError('Password is invalid')
      } else {
        setLoginError('Invalid username or password')
      }
    } finally {
      setLoginLoading(false)
    }
  }

  const handleReset = async (e) => {
    e.preventDefault()
    setResetError('')

    if (newPassword !== confirmNewPwd)
      return setResetError('Passwords do not match')
    if (newPassword.length < 6)
      return setResetError('Minimum 6 characters required')

    setResetLoading(true)
    try {
      await api.post('/auth/first-login-reset', {
        usernameOrEmail,
        oldPassword,
        newPassword,
      })
      setResetSuccess(true)
      setTimeout(() => {
        setShowReset(false)
        setResetSuccess(false)
        setOldPassword('')
        setNewPassword('')
        setConfirmNewPwd('')
      }, 2000)
    } catch (err) {
      setResetError(err.response?.data?.message || 'Reset failed')
    } finally {
      setResetLoading(false)
    }
  }

  return (
    <>
      <div className="login-wrapper">
        <div className="card login-card">
          <h5 className="text-center mb-1 text-primary fw-bold">
            Daily<span className="text-purple">Task</span>
          </h5>
          <p className="text-center text-muted small mb-4">
            Eisenhower Matrix Task Management
          </p>

          {loginError && (
            <div className="alert alert-danger py-2 small">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label small">Username or Email</label>
              <input
                className={`form-control ${usernameError ? 'is-invalid' : ''}`}
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                required
              />
              {usernameError && (
                <div className="invalid-feedback d-block">
                  {usernameError}
                </div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label small">Password</label>
              <div className="input-group">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className={`form-control ${passwordError ? 'is-invalid' : ''}`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPwd((p) => !p)}
                >
                  <i className={`bi bi-eye${showPwd ? '-slash' : ''}`} />
                </button>
              </div>
              {passwordError && (
                <div className="invalid-feedback d-block">
                  {passwordError}
                </div>
              )}
            </div>

            <button className="btn btn-primary w-100" disabled={loginLoading}>
              {loginLoading && (
                <span className="spinner-border spinner-border-sm me-2" />
              )}
              Sign In
            </button>
          </form>

          <p className="text-muted text-center mt-3 small">
            First time? Use the temporary password sent to your email.
          </p>
        </div>
      </div>

      {showReset && (
        <div className="simple-modal-backdrop">
          <div className="card p-3" style={{ maxWidth: 360 }}>
            <h6 className="mb-3 text-primary">Set New Password</h6>

            {resetSuccess ? (
              <div className="alert alert-success small text-center">
                Password reset successfully
              </div>
            ) : (
              <form onSubmit={handleReset}>
                {resetError && (
                  <div className="alert alert-danger py-2 small">
                    {resetError}
                  </div>
                )}

                <input
                  className="form-control mb-2"
                  type="password"
                  placeholder="Temporary password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                />
                <input
                  className="form-control mb-2"
                  type="password"
                  placeholder="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <input
                  className="form-control mb-3"
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmNewPwd}
                  onChange={(e) => setConfirmNewPwd(e.target.value)}
                  required
                />

                <button
                  className="btn btn-primary w-100"
                  disabled={resetLoading}
                >
                  Reset Password
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <style>{`
        :root {
          --blue: #27235c;
          --purple: #97247e;
          --red: #e01950;
        }

        .login-wrapper {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f5f6fa;
        }

        .login-card {
          width: 100%;
          max-width: 380px;
          padding: 1.75rem;
        }

        .text-primary {
          color: var(--blue) !important;
        }

        .text-purple {
          color: var(--purple);
        }

        .btn-primary {
          background-color: var(--blue);
          border-color: var(--blue);
        }

        .btn-primary:hover {
          background-color: var(--purple);
          border-color: var(--purple);
        }

        .simple-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1050;
        }
      `}</style>
    </>
  )
}

