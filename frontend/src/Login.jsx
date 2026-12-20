
import { useState } from 'react'
import './Login.css'

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter your work email and password.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.message || 'Invalid email or password.')
      }

      if (!data.token) {
        throw new Error('Login response did not include an authentication token.')
      }

      const role = String(data.role || '').replace(/^ROLE_/, '')

      if (!['EMPLOYEE', 'IT_SUPPORT', 'ADMIN'].includes(role)) {
        throw new Error('Your account has an unrecognized role. Contact your administrator.')
      }

      onLogin({
        token: data.token,
        email: data.email || email.trim(),
        role,
      })
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to SupportIQ server. Please check that the backend is running.'
          : err.message || 'Login failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand">
          <div className="login-mark">SI</div>
          <div>
            <div className="login-brand-name">Support<span>IQ</span></div>
            <div className="login-brand-caption">IT SERVICE MANAGEMENT</div>
          </div>
        </div>

        <div className="brand-message">
          <div className="login-eyebrow">INTELLIGENT IT OPERATIONS</div>
          <h1>Technology support,<br />simplified.</h1>
          <p>
            One considered workspace for IT support, ticket management
            and device health.
          </p>
        </div>

        <div className="brand-features">
          <div><span>01</span> Service desk</div>
          <div><span>02</span> Device intelligence</div>
          <div><span>03</span> Secure operations</div>
        </div>

        <div className="brand-footer">
          SUPPORTIQ WORKSPACE <span>·</span> BUILT FOR BETTER IT
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-wrap">
          <div className="form-overline">SECURE WORKSPACE ACCESS</div>
          <h2>Welcome back.</h2>
          <p className="form-description">
            Sign in with your company account to continue.
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="work-email">Work email</label>
            <input
              id="work-email"
              type="email"
              autoComplete="username"
              placeholder="you@company.com"
              value={email}
              onChange={event => setEmail(event.target.value)}
              required
            />

            <div className="password-label-row">
              <label htmlFor="work-password">Password</label>
            </div>

            <div className="password-field">
              <input
                id="work-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(value => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            {error && <div className="login-error" role="alert">{error}</div>}

            <button className="login-submit" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in securely'}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="access-note">
            <span className="lock-symbol">◇</span>
            Access is restricted to administrator-created accounts.
          </div>

          <div className="login-bottom">
            <span>SUPPORTIQ</span>
            <span>SECURE ACCESS · V1.0</span>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Login
