export const ROLES = {
  ADMIN: 'ADMIN',
  CASHIER: 'CASHIER',
}

export const ORDER_TYPES = {
  DINE_IN: 'DINE_IN',
  TAKEAWAY: 'TAKEAWAY',
  DELIVERY: 'DELIVERY',
}

export const ORDER_TYPE_LABELS = {
  DINE_IN: 'Dine-In',
  TAKEAWAY: 'Takeaway',
  DELIVERY: 'Delivery',
}

export const ORDER_STATUSES = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
}

export const ORDER_STATUS_LABELS = {
  PENDING: 'Pending',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
}

export const DISCOUNT_TYPES = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED: 'FIXED',
}

export const PAYMENT_METHODS = {
  CASH: 'CASH',
  CARD: 'CARD',
  LANKA_QR: 'LANKA_QR',
  BANK_TRANSFER: 'BANK_TRANSFER',
}

export const PAYMENT_METHOD_LABELS = {
  CASH: 'Cash',
  CARD: 'Card',
  LANKA_QR: 'LankaQR',
  BANK_TRANSFER: 'Bank Transfer',
}

export const UNITS = ['G', 'KG', 'ML', 'L', 'PCS']

export const UNIT_LABELS = {
  G: 'Grams (g)',
  KG: 'Kilograms (kg)',
  ML: 'Milliliters (ml)',
  L: 'Liters (L)',
  PCS: 'Pieces (pcs)',
}

export const STOCK_MOVEMENT_TYPES = {
  PURCHASE: 'PURCHASE',
  WASTAGE: 'WASTAGE',
  CORRECTION: 'CORRECTION',
  SALE: 'SALE',
  REVERSAL: 'REVERSAL',
}

export const ADJUSTMENT_TYPES = ['PURCHASE', 'WASTAGE', 'CORRECTION']

export const STOCK_MOVEMENT_LABELS = {
  PURCHASE: 'Purchase',
  WASTAGE: 'Wastage',
  CORRECTION: 'Correction',
  SALE: 'Sale',
  REVERSAL: 'Reversal',
}

export const TABLE_AREAS = ['Indoor', 'Garden', 'VIP']

export const SHIFT_STATUSES = {
  OPEN: 'OPEN',
  CLOSED: 'CLOSED',
}

export const CASH_MOVEMENT_TYPES = {
  CASH_IN: 'CASH_IN',
  CASH_OUT: 'CASH_OUT',
}

export const CASH_MOVEMENT_LABELS = {
  CASH_IN: 'Cash In',
  CASH_OUT: 'Cash Out',
}

export const PURCHASE_PAYMENT_STATUSES = {
  PAID: 'PAID',
  PARTIAL: 'PARTIAL',
  UNPAID: 'UNPAID',
}

export const PURCHASE_PAYMENT_STATUS_LABELS = {
  PAID: 'Paid',
  PARTIAL: 'Partial',
  UNPAID: 'Unpaid',
}

export const STORAGE_KEYS = {
  TOKEN: 'pos_token',
  USER: 'pos_user',
  THEME: 'pos_theme',
}

export const QUERY_KEYS = {
  ME: ['auth', 'me'],
  USERS: ['users'],
  USER: (id) => ['users', id],
  SETTINGS: ['settings'],
  CATEGORIES: (params) => (params ? ['categories', params] : ['categories']),
  ITEMS: (params) => (params ? ['items', params] : ['items']),
  ITEM: (id) => ['items', id],
  INGREDIENTS: (params) => (params ? ['ingredients', params] : ['ingredients']),
  INGREDIENT: (id) => ['ingredients', id],
  INGREDIENT_MOVEMENTS: (id, params) => ['ingredients', id, 'movements', params || {}],
  CUSTOMERS: (params) => (params ? ['customers', params] : ['customers']),
  CUSTOMER: (id) => ['customers', id],
  CUSTOMER_ORDERS: (id, params) => ['customers', id, 'orders', params || {}],
  ORDERS: (params) => (params ? ['orders', params] : ['orders']),
  ORDER: (id) => ['orders', id],
  ORDER_RECEIPT: (id) => ['orders', id, 'receipt'],
  TABLES: (params) => (params ? ['tables', params] : ['tables']),
  CURRENT_SHIFT: ['shifts', 'current'],
  SHIFTS: (params) => (params ? ['shifts', params] : ['shifts']),
  SHIFT: (id) => ['shifts', id],
  SUPPLIERS: (params) => (params ? ['suppliers', params] : ['suppliers']),
  PURCHASES: (params) => (params ? ['purchases', params] : ['purchases']),
  PURCHASE: (id) => ['purchases', id],
  LOW_STOCK_REPORT: ['reports', 'low-stock'],
  REVENUE_REPORT: (period, params) => ['reports', 'revenue', period, params],
  ITEM_SALES_REPORT: (params) => ['reports', 'items', params],
  DASHBOARD: ['reports', 'dashboard'],
}
