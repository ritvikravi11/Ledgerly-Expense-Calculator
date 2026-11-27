import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  BarChart3,
  ChevronDown,
  CircleHelp,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Plus,
  ReceiptText,
  Search,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react'
import api from './api/axios'
import AuthScreen from './components/AuthScreen'
import TransactionModal from './components/TransactionModal'
import {
  clearAuthSession,
  getAuthSession,
  type AuthUser,
  type AuthSession,
} from './lib/auth'
import type {
  Category,
  Summary,
  Transaction,
  TransactionCreatePayload,
} from './types'
import './App.css'

const SpendingChart = lazy(() => import('./components/SpendingChart'))

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

const fallbackColors = ['#647b68', '#d2a35e', '#7b8faf', '#c47e68', '#8e81b4']

function formatCurrency(value: number | string | null | undefined) {
  return currencyFormatter.format(Number(value) || 0)
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function colorForCategory(
  categoryId: number,
  categories: Category[],
  index: number,
) {
  return (
    categories.find((category) => category.id === categoryId)?.colorHex ||
    fallbackColors[index % fallbackColors.length]
  )
}

function errorMessage(error: unknown) {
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
  return 'Something went wrong. Please try again.'
}

function App() {
  const [session, setSession] = useState<AuthSession | null>(getAuthSession)

  useEffect(() => {
    const handleExpiredSession = () => setSession(null)
    window.addEventListener('ledgerly:auth-expired', handleExpiredSession)
    return () => window.removeEventListener('ledgerly:auth-expired', handleExpiredSession)
  }, [])

  if (!session) {
    return <AuthScreen onAuthenticated={setSession} />
  }

  return (
    <Dashboard
      user={session.user}
      onLogout={() => {
        clearAuthSession()
        setSession(null)
      }}
    />
  )
}

function Dashboard({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const [today] = useState(() => new Date())
  const [month, setMonth] = useState(today.getMonth() + 1)
  const [year, setYear] = useState(today.getFullYear())
  const [categories, setCategories] = useState<Category[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [dashboardError, setDashboardError] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const years = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => today.getFullYear() - 5 + index),
    [today],
  )

  useEffect(() => {
    let active = true

    api
      .get<Category[]>('/categories')
      .then(({ data }) => {
        if (active) {
          setCategories(data)
          setCategoryError('')
        }
      })
      .catch((error: unknown) => {
        if (active) setCategoryError(errorMessage(error))
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  useEffect(() => {
    let active = true
    const params = {
      month,
      year,
      ...(categoryFilter === 'all' ? {} : { categoryId: Number(categoryFilter) }),
    }

    Promise.all([
      api.get<Summary>('/analytics/summary', { params: { month, year } }),
      api.get<Transaction[]>('/transactions', { params }),
    ])
      .then(([summaryResponse, transactionResponse]) => {
        if (!active) return
        setSummary(summaryResponse.data)
        setTransactions(transactionResponse.data)
        setDashboardError('')
      })
      .catch((error: unknown) => {
        if (active) setDashboardError(errorMessage(error))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [month, year, categoryFilter, reloadKey])

  const expenseBreakdown = useMemo(
    () =>
      (summary?.categoryBreakdown ?? [])
        .filter((item) => item.type === 'EXPENSE')
        .map((item, index) => ({
          ...item,
          value: Number(item.totalAmount),
          color: colorForCategory(item.categoryId, categories, index),
        }))
        .sort((left, right) => right.value - left.value),
    [summary, categories],
  )

  const reloadDashboard = useCallback(() => {
    setLoading(true)
    setReloadKey((key) => key + 1)
  }, [])

  async function createTransaction(payload: TransactionCreatePayload) {
    setSaving(true)
    setFormError('')
    try {
      await api.post('/transactions', payload)
      setModalOpen(false)
      reloadDashboard()
    } catch (error) {
      setFormError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function deleteTransaction(transaction: Transaction) {
    const confirmed = window.confirm(
      `Delete the ${formatCurrency(transaction.amount)} transaction?`,
    )
    if (!confirmed) return

    try {
      await api.delete(`/transactions/${transaction.id}`)
      reloadDashboard()
    } catch (error) {
      setDashboardError(errorMessage(error))
    }
  }

  function openTransactionModal() {
    setFormError('')
    setModalOpen(true)
  }

  const monthLabel = new Intl.DateTimeFormat('en', { month: 'long' }).format(
    new Date(year, month - 1, 1),
  )

  return (
    <div className="app-shell min-h-screen bg-[#f5f7f5] text-slate-900">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="Ledgerly home">
          <span className="brand-mark">
            <Wallet size={20} strokeWidth={2.2} />
          </span>
          <span>ledgerly</span>
          <span className="brand-period">.</span>
        </a>

        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#overview">
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </a>
          <a className="nav-link" href="#transactions">
            <ReceiptText size={18} />
            <span>Transactions</span>
          </a>
          <a className="nav-link" href="#spending">
            <BarChart3 size={18} />
            <span>Insights</span>
          </a>
        </nav>

        <div className="sidebar-spacer" />
        <div className="sidebar-tip">
          <span className="tip-icon"><Sparkles size={16} /></span>
          <p className="tip-title">A little consistency goes a long way.</p>
          <p className="tip-copy">Log your spending to keep your goals in sight.</p>
          <button type="button" className="tip-link" onClick={openTransactionModal}>
            Add a transaction <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="profile-card">
          <div className="avatar">{userInitials(user.name)}</div>
          <div className="profile-text">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark"><Wallet size={19} /></span>
            <span>ledgerly<span className="brand-period">.</span></span>
          </div>
          <div className="breadcrumb">
            <span>Workspace</span><span className="breadcrumb-slash">/</span><strong>Overview</strong>
          </div>
          <div className="topbar-right">
            <span className="live-dot" aria-hidden="true" />
            <span className="topbar-greeting">Hi, {user.name.split(' ')[0]}</span>
            <span className="topbar-avatar">{userInitials(user.name)}</span>
            <button type="button" className="logout-button" onClick={onLogout}>
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <p className="eyebrow">YOUR MONEY, IN FOCUS</p>
              <h1>Good to see you, {user.name.split(' ')[0]}.</h1>
              <p className="page-subtitle">Here’s what’s happening with your finances.</p>
            </div>
            <div className="heading-actions">
              <label className="period-control">
                <span className="sr-only">Select month</span>
                <select
                  aria-label="Select month"
                  value={month}
                  onChange={(event) => {
                    setLoading(true)
                    setMonth(Number(event.target.value))
                  }}
                >
                  {Array.from({ length: 12 }, (_, index) => index + 1).map((value) => (
                    <option key={value} value={value}>
                      {new Intl.DateTimeFormat('en', { month: 'short' }).format(
                        new Date(year, value - 1, 1),
                      )}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </label>
              <label className="period-control year-control">
                <span className="sr-only">Select year</span>
                <select
                  aria-label="Select year"
                  value={year}
                  onChange={(event) => {
                    setLoading(true)
                    setYear(Number(event.target.value))
                  }}
                >
                  {years.map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
                <ChevronDown size={14} />
              </label>
              <button type="button" className="primary-button" onClick={openTransactionModal}>
                <Plus size={17} strokeWidth={2.4} />
                <span>Log transaction</span>
              </button>
            </div>
          </section>

          {(dashboardError || categoryError) && (
            <div className="error-banner" role="alert">
              <CircleHelp size={18} />
              <span>{dashboardError || categoryError}</span>
              <button
                type="button"
                className="error-retry"
                onClick={reloadDashboard}
              >
                Retry
              </button>
            </div>
          )}

          <section className="metrics-grid" aria-label="Monthly summary">
            <MetricCard
              title="Total income"
              amount={formatCurrency(summary?.totalIncome)}
              detail={`${monthLabel} ${year} · Money in`}
              icon={<ArrowDownLeft size={19} />}
              tone="income"
              loading={loading && !summary}
            />
            <MetricCard
              title="Total expenses"
              amount={formatCurrency(summary?.totalExpense)}
              detail={`${monthLabel} ${year} · Money out`}
              icon={<ArrowUpRight size={19} />}
              tone="expense"
              loading={loading && !summary}
            />
            <MetricCard
              title="Net balance"
              amount={formatCurrency(summary?.netBalance)}
              detail="Income minus expenses"
              icon={<ArrowLeftRight size={19} />}
              tone="balance"
              loading={loading && !summary}
            />
          </section>

          <section className="dashboard-grid">
            <article className="panel spending-panel" id="spending">
              <div className="panel-heading">
                <div>
                  <p className="section-kicker">SPENDING</p>
                  <h2>Where it went</h2>
                </div>
                <span className="period-chip">{monthLabel} {year}</span>
              </div>
              {expenseBreakdown.length > 0 ? (
                <>
                  <Suspense fallback={<div className="chart-wrap" aria-label="Loading chart" />}>
                    <SpendingChart
                      data={expenseBreakdown}
                      total={summary?.totalExpense ?? 0}
                      month={monthLabel}
                    />
                  </Suspense>
                  <div className="category-legend">
                    {expenseBreakdown.slice(0, 5).map((item) => (
                      <div className="legend-row" key={item.categoryId}>
                        <span className="legend-name">
                          <span className="legend-dot" style={{ backgroundColor: item.color }} />
                          {item.categoryName}
                        </span>
                        <strong>{formatCurrency(item.value)}</strong>
                      </div>
                    ))}
                    {expenseBreakdown.length > 5 && (
                      <span className="more-categories">
                        +{expenseBreakdown.length - 5} more categories
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <div className="empty-chart">
                  <div className="empty-chart-icon"><BarChart3 size={21} /></div>
                  <strong>No spending to show yet</strong>
                  <span>Log an expense to see your category breakdown.</span>
                  <button type="button" onClick={openTransactionModal}>Add expense</button>
                </div>
              )}
            </article>

            <article className="panel transactions-panel" id="transactions">
              <div className="panel-heading transactions-heading">
                <div>
                  <p className="section-kicker">YOUR ACTIVITY</p>
                  <h2>Recent transactions</h2>
                </div>
                <label className="filter-control">
                  <Search size={15} />
                  <span className="sr-only">Filter transactions by category</span>
                  <select
                    aria-label="Filter transactions by category"
                    value={categoryFilter}
                    onChange={(event) => {
                      setLoading(true)
                      setCategoryFilter(event.target.value)
                    }}
                  >
                    <option value="all">All categories</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                  <ChevronDown size={13} />
                </label>
              </div>

              <div className="table-scroll">
                <table className="transactions-table">
                  <thead>
                    <tr>
                      <th>Transaction</th>
                      <th>Date</th>
                      <th>Payment</th>
                      <th className="amount-heading">Amount</th>
                      <th><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((transaction) => (
                      <tr key={transaction.id}>
                        <td>
                          <div className="transaction-name-cell">
                            <span
                              className={`transaction-type-icon ${transaction.type.toLowerCase()}`}
                            >
                              {transaction.type === 'INCOME'
                                ? <ArrowDownLeft size={16} />
                                : <ArrowUpRight size={16} />}
                            </span>
                            <span className="transaction-copy">
                              <strong>{transaction.categoryName}</strong>
                              <small>{transaction.note || transaction.type.toLowerCase()}</small>
                            </span>
                          </div>
                        </td>
                        <td className="date-cell">{formatDate(transaction.transactionDate)}</td>
                        <td>
                          <span className="payment-method">
                            <CreditCard size={13} />
                            {transaction.paymentMethod}
                          </span>
                        </td>
                        <td className={`amount-cell ${transaction.type.toLowerCase()}`}>
                          {transaction.type === 'INCOME' ? '+' : '−'}
                          {formatCurrency(transaction.amount)}
                        </td>
                        <td className="action-cell">
                          <button
                            type="button"
                            className="delete-button"
                            aria-label={`Delete ${transaction.categoryName} transaction`}
                            title="Delete transaction"
                            onClick={() => void deleteTransaction(transaction)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!loading && transactions.length === 0 && (
                      <tr>
                        <td colSpan={5}>
                          <div className="empty-table">
                            <ReceiptText size={20} />
                            <span>No transactions for {monthLabel} {year}.</span>
                          </div>
                        </td>
                      </tr>
                    )}
                    {loading && transactions.length === 0 && (
                      <tr>
                        <td colSpan={5}>
                          <div className="empty-table loading-copy">Loading transactions…</div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="table-footer">
                <span>{transactions.length} transaction{transactions.length === 1 ? '' : 's'}</span>
                <span className="table-month"><span className="live-dot" /> {monthLabel} {year}</span>
              </div>
            </article>
          </section>

          <footer className="page-footer">
            <span>Made for a clearer view of your money.</span>
            <span>Ledgerly <span className="footer-dot">·</span> Personal finance</span>
          </footer>
        </div>
      </main>

      {modalOpen && (
        <TransactionModal
          open={modalOpen}
          categories={categories}
          saving={saving}
          error={formError}
          onClose={() => {
            setModalOpen(false)
            setFormError('')
          }}
          onSubmit={createTransaction}
        />
      )}
    </div>
  )
}

function userInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

interface MetricCardProps {
  title: string
  amount: string
  detail: string
  icon: React.ReactNode
  tone: 'income' | 'expense' | 'balance'
  loading: boolean
}

function MetricCard({ title, amount, detail, icon, tone, loading }: MetricCardProps) {
  return (
    <article className="metric-card">
      <div className="metric-topline">
        <span className="metric-title">{title}</span>
        <span className={`metric-icon ${tone}`}>{icon}</span>
      </div>
      <div className={`metric-amount ${loading ? 'skeleton-text' : ''}`}>
        {loading ? '— — —' : amount}
      </div>
      <div className="metric-detail">{detail}</div>
      <div className={`metric-accent ${tone}`} />
    </article>
  )
}

export default App
