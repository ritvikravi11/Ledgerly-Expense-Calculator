export interface AuthUser {
  id: number
  name: string
  email: string
  monthlyBudget: number
}

export interface AuthSession {
  token: string
  tokenType: string
  user: AuthUser
}

const tokenStorageKey = 'token'
const userStorageKey = 'user'
const userNameStorageKey = 'userName'
const legacyAuthStorageKey = 'ledgerly.auth'

export function getAuthSession(): AuthSession | null {
  const token = localStorage.getItem(tokenStorageKey)
  const storedUser = localStorage.getItem(userStorageKey)
  if (token && storedUser) {
    try {
      const user = JSON.parse(storedUser) as AuthUser
      if (user.name && user.email) {
        return { token, tokenType: 'Bearer', user }
      }
    } catch {
      clearAuthSession()
    }
    clearAuthSession()
  }

  const legacySession = localStorage.getItem(legacyAuthStorageKey)
  if (!legacySession) return null
  try {
    const session = JSON.parse(legacySession) as AuthSession
    if (session.token && session.user?.name && session.user?.email) {
      saveAuthSession(session)
      return session
    }
  } catch {
    clearAuthSession()
  }
  clearAuthSession()
  return null
}

export function getAuthToken() {
  return localStorage.getItem(tokenStorageKey)
}

export function saveAuthSession(session: AuthSession) {
  localStorage.setItem(tokenStorageKey, session.token)
  localStorage.setItem(userStorageKey, JSON.stringify(session.user))
  localStorage.setItem(userNameStorageKey, session.user.name)
  localStorage.removeItem(legacyAuthStorageKey)
}

export function clearAuthSession() {
  localStorage.removeItem(tokenStorageKey)
  localStorage.removeItem(userStorageKey)
  localStorage.removeItem(userNameStorageKey)
  localStorage.removeItem(legacyAuthStorageKey)
}
