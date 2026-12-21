import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ORDER_TYPES } from '@/lib/constants'

const INITIAL_STATE = {
  editingOrderId: null,
  editingOrderNo: null,
  orderType: ORDER_TYPES.DINE_IN,
  tableNo: '',
  customer: null,
  lines: [],
  billDiscountType: null,
  billDiscountValue: 0,
  discountNote: '',
  applyServiceCharge: true,
}

export const useCartStore = create(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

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
          tableNo: orderType === ORDER_TYPES.DINE_IN ? state.tableNo : '',
        })),

      setTableNo: (tableNo) => set({ tableNo }),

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

      clearCart: () => set({ ...INITIAL_STATE }),

      buildOrderRequest: (payment = null) => {
        const state = get()
        const payload = {
          orderType: state.orderType,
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
