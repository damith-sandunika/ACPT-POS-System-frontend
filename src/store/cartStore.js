import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { format } from 'date-fns'
import { ORDER_TYPES } from '@/lib/constants'

const INITIAL_ACTIVE_CART = {
  editingOrderId: null,
  editingOrderNo: null,
  orderType: ORDER_TYPES.DINE_IN,
  tableId: null,
  tableNo: '',
  customer: null,
  lines: [],
  billDiscountType: null,
  billDiscountValue: 0,
  discountNote: '',
  applyServiceCharge: true,
}

function buildAutoParkLabel(state) {
  const parts = []
  if (state.orderType === ORDER_TYPES.DINE_IN && state.tableNo?.trim()) {
    parts.push(`Table ${state.tableNo.trim()}`)
  }
  if (state.customer?.name) {
    parts.push(state.customer.name)
  }
  if (parts.length > 0) {
    return parts.join(' · ')
  }
  return `Bill ${format(new Date(), 'HH:mm')}`
}

function extractCartSnapshot(state) {
  return {
    editingOrderId: state.editingOrderId,
    editingOrderNo: state.editingOrderNo,
    orderType: state.orderType,
    tableId: state.tableId,
    tableNo: state.tableNo,
    customer: state.customer,
    lines: state.lines,
    billDiscountType: state.billDiscountType,
    billDiscountValue: state.billDiscountValue,
    discountNote: state.discountNote,
    applyServiceCharge: state.applyServiceCharge,
  }
}

export const useCartStore = create(
  persist(
    (set, get) => ({
      ...INITIAL_ACTIVE_CART,
      parkedCarts: [],

      addItem: (item) =>
        set((state) => {
          const existing = state.lines.find((l) => l.menuItemId === item.id)
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.menuItemId === item.id ? { ...l, quantity: l.quantity + 1 } : l
              ),
            }
          }
          return {
            lines: [
              ...state.lines,
              {
                menuItemId: item.id,
                code: item.code,
                name: item.name,
                unitPrice: Number(item.sellingPrice),
                quantity: 1,
                discountType: null,
                discountValue: 0,
              },
            ],
          }
        }),

      incrementQty: (menuItemId) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.menuItemId === menuItemId ? { ...l, quantity: l.quantity + 1 } : l
          ),
        })),

      decrementQty: (menuItemId) =>
        set((state) => ({
          lines: state.lines
            .map((l) =>
              l.menuItemId === menuItemId ? { ...l, quantity: l.quantity - 1 } : l
            )
            .filter((l) => l.quantity > 0),
        })),

      removeLine: (menuItemId) =>
        set((state) => ({
          lines: state.lines.filter((l) => l.menuItemId !== menuItemId),
        })),

      setLineDiscount: (menuItemId, discountType, discountValue) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.menuItemId === menuItemId
              ? {
                  ...l,
                  discountType: discountValue > 0 ? discountType : null,
                  discountValue: discountValue > 0 ? Number(discountValue) : 0,
                }
              : l
          ),
        })),

      setOrderType: (orderType) =>
        set((state) => ({
          orderType,
          tableId: orderType === ORDER_TYPES.DINE_IN ? state.tableId : null,
          tableNo: orderType === ORDER_TYPES.DINE_IN ? state.tableNo : '',
        })),

      setTableNo: (tableNo) => set({ tableNo, tableId: null }),

      setTable: (tableId, tableNo) =>
        set({
          orderType: ORDER_TYPES.DINE_IN,
          tableId: tableId ?? null,
          tableNo: tableNo || '',
        }),

      setCustomer: (customer) => set({ customer }),

      setBillDiscount: (billDiscountType, billDiscountValue, discountNote = '') =>
        set({
          billDiscountType: billDiscountValue > 0 ? billDiscountType : null,
          billDiscountValue: billDiscountValue > 0 ? Number(billDiscountValue) : 0,
          discountNote: discountNote || '',
        }),

      setApplyServiceCharge: (applyServiceCharge) => set({ applyServiceCharge }),

      loadPendingOrder: (order) =>
        set({
          editingOrderId: order.id,
          editingOrderNo: order.orderNo,
          orderType: order.orderType,
          tableId: order.tableId ?? null,
          tableNo: order.tableNo || '',
          customer: order.customer || null,
          lines: (order.items || []).map((it) => ({
            menuItemId: it.menuItemId,
            code: '',
            name: it.itemName,
            unitPrice: Number(it.unitPrice),
            quantity: Number(it.quantity),
            discountType: it.discountType || null,
            discountValue: Number(it.discountValue ?? 0),
          })),
          billDiscountType: order.billDiscountType || null,
          billDiscountValue: Number(order.billDiscountValue ?? 0),
          discountNote: order.discountNote || '',
          applyServiceCharge: Number(order.serviceChargePercent ?? 0) > 0,
        }),

      clearCart: () => set({ ...INITIAL_ACTIVE_CART }),

      parkCurrentCart: (customLabel = '') => {
        const state = get()
        if (!state.lines || state.lines.length === 0) return null
        const entry = {
          id: `park-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          label: customLabel.trim() || buildAutoParkLabel(state),
          parkedAt: new Date().toISOString(),
          snapshot: extractCartSnapshot(state),
        }
        set({
          ...INITIAL_ACTIVE_CART,
          parkedCarts: [entry, ...(state.parkedCarts || [])],
        })
        return entry
      },

      resumeParkedCart: (id) => {
        const state = get()
        const target = (state.parkedCarts || []).find((p) => p.id === id)
        if (!target) return null

        let nextParked = (state.parkedCarts || []).filter((p) => p.id !== id)

        if (state.lines && state.lines.length > 0) {
          const autoParked = {
            id: `park-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            label: buildAutoParkLabel(state),
            parkedAt: new Date().toISOString(),
            snapshot: extractCartSnapshot(state),
          }
          nextParked = [autoParked, ...nextParked]
        }

        set({
          ...INITIAL_ACTIVE_CART,
          ...target.snapshot,
          parkedCarts: nextParked,
        })
        return target
      },

      deleteParkedCart: (id) =>
        set((state) => ({
          parkedCarts: (state.parkedCarts || []).filter((p) => p.id !== id),
        })),

      buildOrderRequest: (payment = null) => {
        const state = get()
        const payload = {
          orderType: state.orderType,
          tableId: state.orderType === ORDER_TYPES.DINE_IN ? state.tableId ?? null : null,
          tableNo:
            state.orderType === ORDER_TYPES.DINE_IN && state.tableNo.trim()
              ? state.tableNo.trim()
              : null,
          customerId: state.customer?.id ?? null,
          items: state.lines.map((l) => ({
            menuItemId: l.menuItemId,
            quantity: l.quantity,
            ...(l.discountType && l.discountValue > 0
              ? { discountType: l.discountType, discountValue: Number(l.discountValue) }
              : {}),
          })),
          ...(state.billDiscountType && state.billDiscountValue > 0
            ? {
                billDiscountType: state.billDiscountType,
                billDiscountValue: Number(state.billDiscountValue),
              }
            : {}),
          ...(state.discountNote.trim() ? { discountNote: state.discountNote.trim() } : {}),
          applyServiceCharge: state.orderType === ORDER_TYPES.DINE_IN ? state.applyServiceCharge : false,
        }
        if (payment) {
          payload.payment = payment
        }
        return payload
      },
    }),
    {
      name: 'pos-cart-storage',
    }
  )
)
