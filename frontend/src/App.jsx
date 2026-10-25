import { useState, useEffect, useCallback } from 'react'
import './App.css'
import Login from './Login'

const API_URL = 'http://localhost:8080/api'
const DEVICE_API_URL = 'http://127.0.0.1:5001/device'
const SESSION_KEY = 'supportiq_session'

function normalizeStatus(status) {
  const value = String(status || 'OPEN')
    .toUpperCase()
    .replaceAll(' ', '_')

  if (value === 'IN_PROGRESS') return 'In Progress'
  if (value === 'RESOLVED') return 'Resolved'
  return 'Open'
}

function App() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || null
    } catch {
      return null
    }
  })

  const [activePage, setActivePage] = useState('Dashboard')
  const [tickets, setTickets] = useState([])
  const [employees, setEmployees] = useState([])
  const [device, setDevice] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [ticketFormOpen, setTicketFormOpen] = useState(false)
  const [ticketForm, setTicketForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
  })

  const role = String(session?.role || '')
    .replace(/^ROLE_/, '')
    .toUpperCase()

  const loadTickets = useCallback(async () => {
    if (!session?.token) return

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/tickets`, {
        headers: {
          Authorization: `Bearer ${session.token}`,
        },
      })

      if (response.status === 401) {
        sessionStorage.removeItem(SESSION_KEY)
        setSession(null)
        return
      }

      if (!response.ok) {
        throw new Error('Unable to load tickets.')
      }

      const data = await response.json()

      setTickets(
        Array.isArray(data)
          ? data.map(ticket => ({
              ...ticket,
              status: normalizeStatus(ticket.status),
              priority: ticket.priority || 'Medium',
            }))
          : []
      )
    } catch (err) {
      setError(err.message || 'Unable to load tickets.')
    } finally {
      setLoading(false)
    }
  }, [session])

  const loadEmployees = useCallback(async () => {
    if (!session?.token) return

    try {
      const response = await fetch(`${API_URL}/users`, {
        headers: {
          Authorization: `Bearer ${session.token}`,
        },
      })

      if (!response.ok) throw new Error('Unable to load employees.')

      const data = await response.json()
      setEmployees(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
    }
  }, [session])

  const loadDevice = useCallback(async () => {
    try {
      const response = await fetch(DEVICE_API_URL)

      if (!response.ok) throw new Error('Device API unavailable.')

      setDevice(await response.json())
      setError('')
    } catch {
      setError(
        'Device API is unavailable. Please start the Python device server.'
      )
    }
  }, [])

  useEffect(() => {
    if (session?.token) loadTickets()
  }, [session?.token, loadTickets])

  useEffect(() => {
    if (activePage === 'Employees' && role === 'ADMIN') {
      loadEmployees()
    }

    if (activePage === 'Devices') {
      loadDevice()
    }
  }, [activePage, role, loadEmployees, loadDevice])

  function handleLogin(user) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user))
    setSession(user)
    setActivePage('Dashboard')
  }

  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY)
    setSession(null)
    setTickets([])
    setEmployees([])
    setDevice(null)
    setActivePage('Dashboard')
  }

  async function createTicket(event) {
    event.preventDefault()

    if (!session?.token) return

    if (!ticketForm.title.trim()) {
      setError('Please enter a ticket title.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          title: ticketForm.title.trim(),
          description:
            ticketForm.description.trim() || 'New support request',
          priority: ticketForm.priority,
          status: 'OPEN',
        }),
      })

      if (response.status === 401) {
        sessionStorage.removeItem(SESSION_KEY)
        setSession(null)
        return
      }

      if (!response.ok) {
        throw new Error(`Unable to create ticket: ${response.status}`)
      }

      setTicketForm({
        title: '',
        description: '',
        priority: 'Medium',
      })

      setTicketFormOpen(false)

      await loadTickets()
      setActivePage('Tickets')
    } catch (err) {
      setError(err.message || 'Unable to create ticket.')
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(ticket, status) {
    try {
      const response = await fetch(
        `${API_URL}/tickets/${ticket.id}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.token}`,
          },
          body: JSON.stringify({
            status: status.toUpperCase().replaceAll(' ', '_'),
          }),
        }
      )

      if (!response.ok) throw new Error('Unable to update ticket.')

      await loadTickets()
    } catch (err) {
      setError(err.message)
    }
  }

  if (!session) {
    return <Login onLogin={handleLogin} />
  }

  const openCount = tickets.filter(
    ticket => ticket.status === 'Open'
  ).length

  const progressCount = tickets.filter(
    ticket => ticket.status === 'In Progress'
  ).length

  const resolvedCount = tickets.filter(
    ticket => ticket.status === 'Resolved'
  ).length

const navigation = [
  'Dashboard',
  'Tickets',
  'Devices',
  'Employees',
  'Reports',
]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-copy">
            <div className="brand-name">
              Support<span>IQ</span>
            </div>
            <div className="brand-caption">
              IT SERVICE MANAGEMENT
            </div>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map(page => (
            <button
              key={page}
              type="button"
              className={`nav-item ${
                activePage === page ? 'active' : ''
              }`}
              onClick={() => setActivePage(page)}
            >
              {page}
              {page === 'Tickets' && ` (${tickets.length})`}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <strong>{session.email}</strong>
            <small>{role}</small>
          </div>
          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace / {activePage}
          </div>
        </header>

        <div className="page-content">
          {error && (
            <div
              role="alert"
              style={{
                padding: '12px',
                marginBottom: '16px',
                color: '#a12626',
                background: '#fff0f0',
                borderRadius: '8px',
              }}
            >
              {error}
              <button
                type="button"
                onClick={() => setError('')}
                style={{ marginLeft: '12px' }}
              >
                Close
              </button>
            </div>
          )}

          <section className="welcome-row">
            <div>
              <div className="eyebrow">
                SUPPORT OPERATIONS / OVERVIEW
              </div>
              <h1>
                {activePage === 'Dashboard'
                  ? 'A clearer view of IT.'
                  : activePage}
              </h1>
              <p>
                Everything your support team needs in one workspace.
              </p>
            </div>

            {(role === 'ADMIN' || role === 'IT_SUPPORT') && (
              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  setError('')
                  setTicketFormOpen(true)
                }}
              >
                + New ticket
              </button>
            )}
          </section>

          {(activePage === 'Dashboard' ||
            activePage === 'Tickets') && (
            <>
              <section className="metric-grid">
                {[
                  ['Total tickets', tickets.length],
                  ['Open tickets', openCount],
                  ['In progress', progressCount],
                  ['Resolved', resolvedCount],
                ].map(([label, value]) => (
                  <article className="metric-card" key={label}>
                    <div className="metric-top">{label}</div>
                    <div className="metric-value">{value}</div>
                  </article>
                ))}
              </section>

              <section className="content-panel">
                <div className="panel-heading">
                  <h2>
                    {activePage === 'Dashboard'
                      ? 'Recent tickets'
                      : 'Ticket management'}
                  </h2>
                  <button
                    type="button"
                    onClick={loadTickets}
                    disabled={loading}
                  >
                    {loading ? 'Loading...' : 'Refresh'}
                  </button>
                </div>

                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>REQUEST</th>
                        <th>DESCRIPTION</th>
                        <th>PRIORITY</th>
                        <th>STATUS</th>
                        <th>ID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tickets.map((ticket, index) => (
                        <tr key={ticket.id ?? index}>
                          <td>{ticket.title || 'Support request'}</td>
                          <td>{ticket.description || '—'}</td>
                          <td>{ticket.priority || 'Medium'}</td>
                          <td>
                            <select
                              value={ticket.status}
                              disabled={role === 'EMPLOYEE'}
                              onChange={event =>
                                updateStatus(ticket, event.target.value)
                              }
                            >
                              <option>Open</option>
                              <option>In Progress</option>
                              <option>Resolved</option>
                            </select>
                          </td>
                          <td>#{ticket.id}</td>
                        </tr>
                      ))}

                      {!loading && tickets.length === 0 && (
                        <tr>
                          <td colSpan="5">No tickets found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activePage === 'Devices' && (
            <section className="content-panel">
              <div className="panel-heading">
                <h2>Device health</h2>
                <button type="button" onClick={loadDevice}>
                  Refresh device
                </button>
              </div>

              {device ? (
                <div className="metric-grid">
                  <article className="metric-card">
                    <h3>Device</h3>
                    <p>{device.device_name}</p>
                    <p>{device.operating_system}</p>
                  </article>
                  <article className="metric-card">
                    <h3>CPU usage</h3>
                    <p>{device.cpu_usage}%</p>
                  </article>
                  <article className="metric-card">
                    <h3>RAM usage</h3>
                    <p>{device.ram_usage}%</p>
                    <p>Total: {device.ram_total_gb} GB</p>
                  </article>
                  <article className="metric-card">
                    <h3>Battery</h3>
                    <p>
                      {device.battery_percent == null
                        ? 'Unavailable'
                        : `${device.battery_percent}%`}
                    </p>
                  </article>
                </div>
              ) : (
                <p>Start the Python device API to view device information.</p>
              )}
            </section>
          )}

          {activePage === 'Employees' && role === 'ADMIN' && (
            <section className="content-panel">
              <div className="panel-heading">
                <h2>Employee management</h2>
                <button type="button" onClick={loadEmployees}>
                  Refresh
                </button>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>NAME</th>
                      <th>EMAIL</th>
                      <th>ROLE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((employee, index) => (
                      <tr key={employee.id ?? index}>
                        <td>{employee.name || '—'}</td>
                        <td>{employee.email || '—'}</td>
                        <td>
                          {String(employee.role || '—').replace(
                            /^ROLE_/,
                            ''
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activePage === 'Reports' && role === 'ADMIN' && (
            <section className="content-panel">
              <h2>Ticket report</h2>
              <p>Total tickets: {tickets.length}</p>
              <p>Open tickets: {openCount}</p>
              <p>In progress: {progressCount}</p>
              <p>Resolved tickets: {resolvedCount}</p>
            </section>
          )}

          <footer className="page-footer">
            SupportIQ · Thoughtful technology support
          </footer>
        </div>
      </main>

      {ticketFormOpen && (
        <div
          role="presentation"
          onClick={event => {
            if (
              event.target === event.currentTarget &&
              !saving
            ) {
              setTicketFormOpen(false)
            }
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(10, 20, 35, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-ticket-heading"
            className="content-panel"
            style={{
              width: '100%',
              maxWidth: '520px',
              background: '#fff',
              color: '#172b4d',
              padding: '28px',
              boxSizing: 'border-box',
              borderRadius: '14px',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div className="panel-heading">
              <div>
                <h2 id="new-ticket-heading">Create New Ticket</h2>
                <p>Enter your support request details.</p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => setTicketFormOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={createTicket}>
              <label
                htmlFor="ticket-title"
                style={{ display: 'block', marginBottom: '8px' }}
              >
                Ticket title *
              </label>
              <input
                id="ticket-title"
                type="text"
                value={ticketForm.title}
                onChange={event =>
                  setTicketForm(current => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                placeholder="Enter ticket title"
                required
                maxLength={150}
                autoFocus
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '12px',
                  marginBottom: '18px',
                }}
              />

              <label
                htmlFor="ticket-description"
                style={{ display: 'block', marginBottom: '8px' }}
              >
                Description
              </label>
              <textarea
                id="ticket-description"
                value={ticketForm.description}
                onChange={event =>
                  setTicketForm(current => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder="Describe the problem"
                rows={4}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '12px',
                  marginBottom: '18px',
                }}
              />

              <label
                htmlFor="ticket-priority"
                style={{ display: 'block', marginBottom: '8px' }}
              >
                Priority
              </label>
              <select
                id="ticket-priority"
                value={ticketForm.priority}
                onChange={event =>
                  setTicketForm(current => ({
                    ...current,
                    priority: event.target.value,
                  }))
                }
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '12px',
                  marginBottom: '24px',
                }}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                }}
              >
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setTicketFormOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving ? 'Creating...' : 'Create Ticket'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default App