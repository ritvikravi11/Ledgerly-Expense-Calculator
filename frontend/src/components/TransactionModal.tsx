import { useEffect, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { ArrowDownLeft, ArrowUpRight, CircleX, Plus, Wallet } from 'lucide-react'
import type {
  Category,
  PaymentMethod,
  TransactionCreatePayload,
  TransactionType,
} from '../types'

interface TransactionModalProps {
  open: boolean
  categories: Category[]
  saving: boolean
  error: string
  onClose: () => void
  onSubmit: (payload: TransactionCreatePayload) => Promise<void>
}

function localDateToday() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

function TransactionModal({
  open,
  categories,
  saving,
  error,
  onClose,
  onSubmit,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('EXPENSE')
  const [categoryId, setCategoryId] = useState('')
  const [amount, setAmount] = useState('')
  const [transactionDate, setTransactionDate] = useState(localDateToday)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI')
  const [note, setNote] = useState('')

  const availableCategories = categories.filter((category) => category.type === type)
  const selectedCategoryId = availableCategories.some(
    (category) => String(category.id) === categoryId,
  )
    ? categoryId
    : String(availableCategories[0]?.id ?? '')

  useEffect(() => {
    if (!open) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !saving) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, saving, onClose])

  if (!open) return null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedCategoryId) return

    await onSubmit({
      categoryId: Number(selectedCategoryId),
      amount: Number(amount),
      type,
      transactionDate,
      paymentMethod,
      ...(note.trim() ? { note: note.trim() } : {}),
    })
  }

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose()
    }}>
      <section
        className="transaction-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-heading">
          <div>
            <span className="modal-kicker"><Wallet size={14} /> KEEP YOUR LEDGER CLOSE</span>
            <h2 id="modal-title">Log a transaction</h2>
            <p>Add the details and we’ll take care of the totals.</p>
          </div>
          <button
            type="button"
            className="modal-close"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={saving}
          >
            <CircleX size={21} />
          </button>
        </div>

        <form
          className="transaction-form"
          autoComplete="off"
          onSubmit={(event) => void handleSubmit(event)}
        >
          <fieldset className="type-toggle">
            <legend>Transaction type</legend>
            <button
              type="button"
              className={type === 'EXPENSE' ? 'selected expense' : ''}
              onClick={() => setType('EXPENSE')}
            >
              <ArrowUpRight size={16} /> Expense
            </button>
            <button
              type="button"
              className={type === 'INCOME' ? 'selected income' : ''}
              onClick={() => setType('INCOME')}
            >
              <ArrowDownLeft size={16} /> Income
            </button>
          </fieldset>

          <label className="form-field amount-field">
            <span>Amount</span>
            <div className="amount-input-wrap">
              <span className="currency-prefix">₹</span>
              <input
                type="number"
                min="0.01"
                max="9999999999.99"
                step="0.01"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />
            </div>
          </label>

          <div className="form-row">
            <label className="form-field">
              <span>Category</span>
              <select
                value={selectedCategoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                required
                disabled={!availableCategories.length}
              >
                {!availableCategories.length && <option value="">No categories available</option>}
                {availableCategories.map((category) => (
                  <option value={category.id} key={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Payment method</span>
              <select
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}
              >
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
                <option value="CASH">Cash</option>
              </select>
            </label>
          </div>

          <div className="form-row">
            <label className="form-field">
              <span>Date</span>
              <input
                type="date"
                value={transactionDate}
                onChange={(event) => setTransactionDate(event.target.value)}
                required
              />
            </label>
            <label className="form-field">
              <span>Note <small>Optional</small></span>
              <input
                type="text"
                maxLength={500}
                placeholder="What was it for?"
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </label>
          </div>

          {error && <div className="form-error" role="alert">{error}</div>}
          {!availableCategories.length && (
            <div className="form-hint" role="status">
              There are no {type.toLowerCase()} categories yet. Add one before logging this transaction.
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button
              type="submit"
              className="primary-button submit-button"
              disabled={saving || !availableCategories.length}
            >
              {saving ? <span className="button-spinner" /> : <Plus size={16} />}
              {saving ? 'Saving…' : 'Save transaction'}
            </button>
          </div>
        </form>
      </section>
    </div>,
    document.body,
  )
}

export default TransactionModal
