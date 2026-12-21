import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { customerService } from '@/services/customerService'
import { QUERY_KEYS } from '@/lib/constants'

export function useCustomers(params = {}, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.CUSTOMERS(params),
    queryFn: () => customerService.list(params),
    enabled,
  })
}

export function useCustomer(id) {
  return useQuery({
    queryKey: QUERY_KEYS.CUSTOMER(id),
    queryFn: () => customerService.getById(id),
    enabled: Boolean(id),
  })
}

export function useCustomerOrders(id, params = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.CUSTOMER_ORDERS(id, params),
    queryFn: () => customerService.getOrders(id, params),
    enabled: Boolean(id),
  })
}

export function useCreateCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload) => customerService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customers'] })
    },
  })
}

export function useUpdateCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) => customerService.update(id, payload),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ['customers'] })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.CUSTOMER(variables.id) })
    },
  })
}
