import { useEffect, useState } from 'react'
import Layout from '../../components/Layout.jsx'
import api from '../../api/axios.js'

/* ───────────────── CONSTANTS ───────────────── */

const Q_LABEL = {
  Q1_DO_FIRST: 'Q1 Do First',
  Q2_SCHEDULE: 'Q2 Schedule',
  Q3_DELEGATE: 'Q3 Delegate',
  Q4_ELIMINATE: 'Q4 Eliminate',
}

const Q_COLOR = {
  Q1_DO_FIRST: '#e01950',
  Q2_SCHEDULE: '#27235c',
  Q3_DELEGATE: '#97247e',
  Q4_ELIMINATE: '#6c757d',
}

const S_LABEL = {
  CREATED: 'Created',
  IN_PROGRESS: 'In Progress',
  BLOCKED: 'Blocked',
  COMPLETED: 'Completed',
}

const S_BSC = {
  CREATED: 'secondary',
  IN_PROGRESS: 'primary',
  BLOCKED: 'danger',
  COMPLETED: 'success',
}

const fmtDT = d =>
  d
    ? new Date(d).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '--'

const isOD = d => d && new Date(d) < new Date()

/* ───────────────── COMPONENT ───────────────── */

export default function TasksPage () {
  const [tasks, setTasks] = useState([])
  const [devs, setDevs] = useState([])
  const [tab, setTab] = useState('list')
  const [filters, setFilters] = useState({
    quadrant: 'ALL',
    status: 'ALL',
    search: '',
  })
  const [msg, setMsg] = useState(null)
  const [loading, setLoading] = useState(false)

  /* Create task */
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [impact, setImpact] = useState('HIGH')
  const [deadline, setDeadline] = useState('')
  const [createLoading, setCreateLoading] = useState(false)

  /* Assign modal */
  const [assignTask, setAssignTask] = useState(null)
  const [developerId, setDeveloperId] = useState('')
  const [assignLoading, setAssignLoading] = useState(false)
  const [assignError, setAssignError] = useState('')

  /* ───────────────── LOAD DATA ───────────────── */

  const load = async () => {
    setLoading(true)
    try {
      const [tRes, dRes] = await Promise.all([
        api.get('/manager/tasks'),
        api.get('/manager/developers'),
      ])

      const taskList = Array.isArray(tRes.data)
        ? tRes.data
        : tRes.data?.content || []

      setTasks(taskList)
      setDevs(dRes.data || [])
    } catch {
      setMsg({ type: 'danger', text: 'Failed to load tasks' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  /* ───────────────── CREATE TASK ───────────────── */

  const handleCreate = async e => {
    e.preventDefault()
    setMsg(null)

    if (!title.trim()) return setMsg({ type: 'danger', text: 'Title is required' })
    if (/^\d+$/.test(title.trim()))
      return setMsg({ type: 'danger', text: 'Title cannot contain only numbers' })
    if (!description.trim())
      return setMsg({ type: 'danger', text: 'Description is required' })
    if (!deadline)
      return setMsg({ type: 'danger', text: 'Deadline is required' })
    if (new Date(deadline) < new Date())
      return setMsg({ type: 'danger', text: 'Deadline cannot be a past date' })

    setCreateLoading(true)
    try {
      await api.post('/manager/tasks', {
        title,
        description,
        impact,
        deadline,
      })
      setTitle('')
      setDescription('')
      setImpact('HIGH')
      setDeadline('')
      await load()
      setTab('list')
      setMsg({ type: 'success', text: 'Task created successfully!' })
    } catch (err) {
      setMsg({
        type: 'danger',
        text: err.response?.data?.message || 'Task creation failed',
      })
    } finally {
      setCreateLoading(false)
    }
  }

  /* ───────────────── ASSIGN TASK ───────────────── */

  const openAssignModal = task => {
    setAssignTask(task)
    setDeveloperId('')
    setAssignError('')
  }

  const handleAssign = async e => {
    e.preventDefault()
    if (!developerId) return

    setAssignLoading(true)
    setAssignError('')

    try {
      await api.post(`/manager/tasks/${assignTask.id}/assign`, {
        developerId: Number(developerId),
      })
      setAssignTask(null)
      await load()
      setMsg({ type: 'success', text: 'Task assigned successfully!' })
    } catch (err) {
      setAssignError(err.response?.data?.message || 'Assignment failed')
    } finally {
      setAssignLoading(false)
    }
  }

  /* ───────────────── FILTER ───────────────── */

  const filtered = tasks.filter(t => {
    if (filters.quadrant !== 'ALL' && t.quadrant !== filters.quadrant) return false
    if (filters.status !== 'ALL' && t.status !== filters.status) return false
    if (
      filters.search &&
      !t.title?.toLowerCase().includes(filters.search.toLowerCase())
    )
      return false
    return true
  })

  /* ───────────────── RENDER ───────────────── */

  return (
    <Layout title="Tasks">
      <h5 className="page-title">
        <i className="bi bi-kanban-fill me-2" />
        Task Management
      </h5>

      {msg && (
        <div className={`alert alert-${msg.type} py-2`}>
          {msg.text}
          <button className="btn-close" onClick={() => setMsg(null)} />
        </div>
      )}

      {/* Tabs */}
      <div className="d-flex gap-2 mb-3">
        <button
          className={`btn btn-sm ${
            tab === 'list' ? 'btn-primary' : 'btn-outline-secondary'
          }`}
          onClick={() => setTab('list')}
        >
          All Tasks <span className="badge bg-white ms-1">{tasks.length}</span>
        </button>
        <button
          className={`btn btn-sm ${
            tab === 'create' ? 'btn-primary' : 'btn-outline-secondary'
          }`}
          onClick={() => setTab('create')}
        >
          + Create Task
        </button>
      </div>

      {/* LIST */}
      {tab === 'list' && (
        <div className="bg-white rounded shadow-sm">
          {loading ? (
            <div className="text-center py-4">
              <span className="spinner-border" />
            </div>
          ) : (
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Title</th>
                  <th>Quadrant</th>
                  <th>Status</th>
                  <th>Assigned</th>
                  <th>Deadline</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id}>
                    <td>{t.title}</td>
                    <td>
                      <span
                        className="badge text-white"
                        style={{ background: Q_COLOR[t.quadrant] }}
                      >
                        {Q_LABEL[t.quadrant]}
                      </span>
                    </td>
                    <td>
                      <span className={`badge bg-${S_BSC[t.status]}`}>
                        {S_LABEL[t.status]}
                      </span>
                    </td>
                    <td>{t.assignedTo?.username || 'Unassigned'}</td>
                    <td className={isOD(t.deadline) ? 'text-danger fw-semibold' : ''}>
                      {fmtDT(t.deadline)}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => openAssignModal(t)}
                      >
                        Assign
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* CREATE */}
      {tab === 'create' && (
        <div className="card shadow-sm p-4 col-md-6">
          <h6 className="fw-bold mb-3">Create New Task</h6>
          <form onSubmit={handleCreate}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Title</label>
              <input className="form-control" value={title} onChange={e => setTitle(e.target.value)} />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Description</label>
              <textarea
                className="form-control"
                rows="3"
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Impact</label>
              <select
                className="form-select"
                value={impact}
                onChange={e => setImpact(e.target.value)}
              >
                <option value="HIGH">High Impact</option>
                <option value="LOW">Low Impact</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold">Deadline</label>
              <input
                type="datetime-local"
                className="form-control"
                value={deadline}
                onChange={e => setDeadline(e.target.value)}
              />
            </div>

            <button className="btn btn-primary w-100" disabled={createLoading}>
              {createLoading ? 'Creating…' : 'Create Task'}
            </button>
          </form>
        </div>
      )}

      {/* ASSIGN MODAL */}
      {assignTask && (
        <>
          <div
            onClick={() => setAssignTask(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.55)',
              zIndex: 1050,
            }}
          />

          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1051,
              maxWidth: '420px',
              width: '100%',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div className="card shadow-lg">
              <div className="card-header d-flex justify-content-between align-items-center">
                <strong>Assign Task</strong>
                <button
                  className="btn-close"
                  onClick={() => setAssignTask(null)}
                />
              </div>

              <form onSubmit={handleAssign}>
                <div className="card-body">
                  <p className="text-muted small mb-2">
                    Assign <strong>{assignTask.title}</strong> to a developer
                  </p>

                  <select
                    className="form-select"
                    value={developerId}
                    onChange={e => setDeveloperId(e.target.value)}
                  >
                    <option value="">Select Developer</option>
                    {devs.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.username}
                      </option>
                    ))}
                  </select>

                  {assignError && (
                    <div
                      className="mt-2 px-2 py-1 rounded small"
                      style={{
                        background: '#fdecec',
                        color: '#b42318',
                        border: '1px solid #f5c2c7',
                      }}
                    >
                      <i className="bi bi-exclamation-triangle-fill me-1" />
                      {assignError}
                    </div>
                  )}
                </div>

                <div className="card-footer d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary w-50"
                    onClick={() => setAssignTask(null)}
                  >
                    Cancel
                  </button>
                  <button className="btn btn-primary w-50" disabled={assignLoading}>
                    {assignLoading ? 'Assigning…' : 'Assign'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </Layout>
  )
}