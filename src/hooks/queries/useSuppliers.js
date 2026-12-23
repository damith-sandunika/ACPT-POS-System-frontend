import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supplierService } from '@/services/supplierService'
import { QUERY_KEYS } from '@/lib/constants'

export function useSuppliers(params = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.SUPPLIERS(params),
    queryFn: () => supplierService.list(params),
  })
}

export function useCreateSupplier() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload) => supplierService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['suppliers'] })
    },
  })
}

export function useUpdateSupplier() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) => supplierService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['suppliers'] })
      qc.invalidateQueries({ queryKey: ['purchases'] })
    },
  })
}

export function useToggleSupplierStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }) => supplierService.updateStatus(id, active),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['suppliers'] })
    },
  })
}
