import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { format } from 'date-fns'
import { ORDER_TYPES } from '@/lib/constants'
import { computeEffectiveUnitPrice, roundMoney } from '@/lib/pricing'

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

export function makeLineKey({ menuItemId, portionId = null, modifierIds = [], kitchenNote = '' }) {
  const sortedMods = [...(modifierIds || [])]
    .map(Number)
    .filter(Number.isFinite)
    .sort((a, b) => a - b)
    .join(',')
  const normNote = (kitchenNote || '').trim().toLowerCase()
  return `${menuItemId}|${portionId ?? ''}|${sortedMods}|${normNote}`
}

function getLineId(line) {
  return line.lineKey || makeLineKey(line)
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

      addItem: (item, options = {}) =>
        set((state) => {
          const portion = options.portion || null
          const modifiers = options.modifiers || []
          const kitchenNote = (options.kitchenNote || '').trim()
          const qtyToAdd = Math.max(1, Number(options.quantity ?? 1))

          const portionId = portion?.id ?? null
          const portionName = portion?.name ?? null
          const modifierIds = modifiers.map((m) => Number(m.id)).filter(Number.isFinite)
          const modifiersSummary =
            modifiers.length > 0 ? modifiers.map((m) => m.name).join(', ') : null
          const modifiersPrice = roundMoney(
            modifiers.reduce((sum, m) => sum + Number(m.price ?? 0), 0)
          )
          const basePrice =
            portion && portion.sellingPrice != null
              ? Number(portion.sellingPrice)
              : Number(item.sellingPrice)
          const unitPrice = computeEffectiveUnitPrice(basePrice, modifiersPrice)

          const lineKey = makeLineKey({
            menuItemId: item.id,
            portionId,
            modifierIds,
            kitchenNote,
          })

          const existing = state.lines.find((l) => getLineId(l) === lineKey)
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                getLineId(l) === lineKey
                  ? { ...l, lineKey, quantity: l.quantity + qtyToAdd }
                  : l
              ),
            }
          }

          return {
            lines: [
              ...state.lines,
              {
                lineKey,
                menuItemId: item.id,
                code: item.code,
                name: item.name,
                portionId,
                portionName,
                modifierIds,
                modifiersSummary,
                modifiersPrice,
                kitchenNote,
                unitPrice,
                quantity: qtyToAdd,
                discountType: null,
                discountValue: 0,
              },
            ],
          }
        }),

      incrementQty: (lineKey) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            getLineId(l) === lineKey ? { ...l, quantity: l.quantity + 1 } : l
          ),
        })),

      decrementQty: (lineKey) =>
        set((state) => ({
          lines: state.lines
            .map((l) =>
              getLineId(l) === lineKey ? { ...l, quantity: l.quantity - 1 } : l
            )
            .filter((l) => l.quantity > 0),
        })),

      removeLine: (lineKey) =>
        set((state) => ({
          lines: state.lines.filter((l) => getLineId(l) !== lineKey),
        })),

      setLineDiscount: (lineKey, discountType, discountValue) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            getLineId(l) === lineKey
              ? {
                  ...l,
                  discountType: discountValue > 0 ? discountType : null,
                  discountValue: discountValue > 0 ? Number(discountValue) : 0,
                }
              : l
          ),
        })),

      setLineNote: (lineKey, kitchenNote) =>
        set((state) => {
          const trimmed = (kitchenNote || '').trim()
          return {
            lines: state.lines.map((l) => {
              if (getLineId(l) !== lineKey) return l
              const updated = { ...l, kitchenNote: trimmed }
              return { ...updated, lineKey: makeLineKey(updated) }
            }),
          }
        }),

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
          lines: (order.items || []).map((it, idx) => {
            const line = {
              menuItemId: it.menuItemId,
              code: '',
              name: it.itemName,
              portionId: it.portionId ?? null,
              portionName: it.portionName ?? null,
              modifierIds: it.modifierIds ?? [],
              modifiersSummary: it.modifiersSummary ?? null,
              modifiersPrice: Number(it.modifiersPrice ?? 0),
              kitchenNote: it.kitchenNote || '',
              unitPrice: Number(it.unitPrice),
              quantity: Number(it.quantity),
              discountType: it.discountType || null,
              discountValue: Number(it.discountValue ?? 0),
            }
            return {
              ...line,
              lineKey: `${makeLineKey(line)}#${it.id ?? idx}`,
            }
          }),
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

      buildOrderRequest: (paymentOrPayments = null) => {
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
            ...(l.portionId ? { portionId: l.portionId } : {}),
            ...(l.modifierIds && l.modifierIds.length > 0 ? { modifierIds: l.modifierIds } : {}),
            ...(l.kitchenNote?.trim() ? { kitchenNote: l.kitchenNote.trim() } : {}),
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
          applyServiceCharge:
            state.orderType === ORDER_TYPES.DINE_IN ? state.applyServiceCharge : false,
        }
        if (paymentOrPayments) {
          if (Array.isArray(paymentOrPayments.payments)) {
            payload.payments = paymentOrPayments.payments
          } else {
            payload.payment = paymentOrPayments
          }
        }
        return payload
      },
    }),
    {
      name: 'pos-cart-storage',
    }
  )
)
