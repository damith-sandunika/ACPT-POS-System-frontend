import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { purchaseService } from '@/services/purchaseService'
import { QUERY_KEYS } from '@/lib/constants'

export function usePurchases(params = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.PURCHASES(params),
    queryFn: () => purchaseService.list(params),
  })
}

export function usePurchase(id, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.PURCHASE(id),
    queryFn: () => purchaseService.getById(id),
    enabled: Boolean(id) && enabled,
  })
}

export function useCreatePurchase() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload) => purchaseService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['purchases'] })
      qc.invalidateQueries({ queryKey: ['suppliers'] })
      qc.invalidateQueries({ queryKey: ['ingredients'] })
      qc.invalidateQueries({ queryKey: ['items'] })
      qc.invalidateQueries({ queryKey: ['reports'] })
    },
  })
}

export function useRecordPurchasePayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, additionalAmount }) =>
      purchaseService.recordPayment(id, additionalAmount),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['purchases'] })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PURCHASE(vars.id) })
      qc.invalidateQueries({ queryKey: ['suppliers'] })
    },
  })
}
