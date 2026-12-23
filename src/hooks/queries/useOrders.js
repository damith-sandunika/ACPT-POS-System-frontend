import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { orderService } from '@/services/orderService'
import { QUERY_KEYS } from '@/lib/constants'

function invalidateOrderRelated(qc, orderId) {
  qc.invalidateQueries({ queryKey: ['orders'] })
  if (orderId) {
    qc.invalidateQueries({ queryKey: QUERY_KEYS.ORDER(orderId) })
    qc.invalidateQueries({ queryKey: QUERY_KEYS.ORDER_RECEIPT(orderId) })
  }
  qc.invalidateQueries({ queryKey: ['items'] })
  qc.invalidateQueries({ queryKey: ['ingredients'] })
  qc.invalidateQueries({ queryKey: ['customers'] })
  qc.invalidateQueries({ queryKey: ['tables'] })
  qc.invalidateQueries({ queryKey: ['reports'] })
}

export function useOrders(params = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.ORDERS(params),
    queryFn: () => orderService.list(params),
  })
}

export function useOrder(id) {
  return useQuery({
    queryKey: QUERY_KEYS.ORDER(id),
    queryFn: () => orderService.getById(id),
    enabled: Boolean(id),
  })
}

export function useOrderReceipt(id, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.ORDER_RECEIPT(id),
    queryFn: () => orderService.getReceipt(id),
    enabled: Boolean(id) && enabled,
  })
}

export function useCreateOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload) => orderService.create(payload),
    onSuccess: (data) => invalidateOrderRelated(qc, data?.id),
  })
}

export function useUpdateOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) => orderService.update(id, payload),
    onSuccess: (_data, variables) => invalidateOrderRelated(qc, variables.id),
  })
}

export function usePayOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) => orderService.pay(id, payload),
    onSuccess: (_data, variables) => invalidateOrderRelated(qc, variables.id),
  })
}

export function useCancelOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }) => orderService.cancel(id, reason),
    onSuccess: (_data, variables) => invalidateOrderRelated(qc, variables.id),
  })
}

export function useRefundOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }) => orderService.refund(id, reason),
    onSuccess: (_data, variables) => invalidateOrderRelated(qc, variables.id),
  })
}
