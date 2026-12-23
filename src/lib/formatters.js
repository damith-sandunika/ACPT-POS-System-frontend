import { format, isValid, parseISO } from 'date-fns'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const qtyFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 3,
})

export function formatAmount(value) {
  const num = Number(value ?? 0)
  if (!Number.isFinite(num)) return '0.00'
  return currencyFormatter.format(num)
}

export function formatCurrency(value) {
  const num = Number(value ?? 0)
  if (!Number.isFinite(num)) return 'Rs. 0.00'
  if (num < 0) {
    return `-Rs. ${currencyFormatter.format(Math.abs(num))}`
  }
  return `Rs. ${currencyFormatter.format(num)}`
}

export function formatQty(value, unit) {
  const num = Number(value ?? 0)
  const formatted = Number.isFinite(num) ? qtyFormatter.format(num) : '0'
  return unit ? `${formatted} ${unit}` : formatted
}

export function formatPercent(value) {
  const num = Number(value ?? 0)
  if (!Number.isFinite(num)) return '0.00%'
  return `${currencyFormatter.format(num)}%`
}

function toDate(value) {
  if (!value) return null
  if (value instanceof Date) return isValid(value) ? value : null
  const parsed = typeof value === 'string' ? parseISO(value) : new Date(value)
  return isValid(parsed) ? parsed : null
}

export function formatDate(value, pattern = 'dd/MM/yyyy HH:mm') {
  const date = toDate(value)
  if (!date) return '—'
  return format(date, pattern)
}

export function formatDateOnly(value) {
  return formatDate(value, 'dd/MM/yyyy')
}

export function toIsoDate(date) {
  const d = toDate(date)
  if (!d) return ''
  return format(d, 'yyyy-MM-dd')
}
