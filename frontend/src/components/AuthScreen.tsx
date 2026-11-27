import { useState, type FormEvent } from 'react'
import { ArrowRight, Wallet } from 'lucide-react'
import api from '../api/axios'
import { saveAuthSession, type AuthSession } from '../lib/auth'
import './AuthScreen.css'

interface AuthScreenProps {
  onAuthenticated: (session: AuthSession) => void
}

function getErrorMessage(error: unknown) {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as {
      response?: { data?: { message?: string; details?: string[] } }
    }).response
    const message = response?.data?.message
    const details = response?.data?.details
    if (message && details?.length) return `${message}: ${details.join('; ')}`
    if (message) return message
  }
  if (error instanceof Error) return error.message
  return 'Unable to connect. Please try again.'
}

export default function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [registering, setRegistering] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSubmitting(true)

    try {
      const { data } = registering
        ? await api.post<AuthSession>('/auth/register', {
            name,
            email,
            password,
          })
        : await api.post<AuthSession>('/auth/login', { email, password })

      saveAuthSession(data)
      onAuthenticated(data)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <a className="auth-brand" href="/" aria-label="Ledgerly home">
          <span className="auth-brand-mark"><Wallet size={20} /></span>
          <span>ledgerly<span className="auth-brand-period">.</span></span>
        </a>
        <p className="auth-eyebrow">YOUR MONEY, IN FOCUS</p>
        <h1 id="auth-title">{registering ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-subtitle">
          {registering
            ? 'Start building a clearer picture of your finances.'
            : 'Sign in to pick up where you left off.'}
        </p>

        <form className="auth-form" onSubmit={(event) => void submit(event)}>
          {registering && (
            <label>
              Name
              <input
                autoComplete="name"
                maxLength={100}
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
          )}
          <label>
            Email
            <input
              autoComplete="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label>
            Password
            <input
              autoComplete={registering ? 'new-password' : 'current-password'}
              type="password"
              minLength={registering ? 8 : undefined}
              maxLength={72}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {registering && <span className="auth-hint">Use at least 8 characters.</span>}
          </label>
          {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}

          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting
              ? 'Please wait…'
              : registering ? 'Create account' : 'Sign in'}
            {!submitting && <ArrowRight size={17} />}
          </button>
        </form>

        <p className="auth-switch">
          {registering ? 'Already have an account?' : 'New to Ledgerly?'}
          <button
            type="button"
            onClick={() => {
              setRegistering((current) => !current)
              setErrorMessage('')
            }}
          >
            {registering ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </section>
    </main>
  )
}
