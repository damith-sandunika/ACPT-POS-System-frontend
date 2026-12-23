import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { itemService } from '@/services/itemService'
import { QUERY_KEYS } from '@/lib/constants'

export function useItems(params = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.ITEMS(params),
    queryFn: () => itemService.list(params),
  })
}

export function useItem(id, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.ITEM(id),
    queryFn: () => itemService.getById(id),
    enabled: Boolean(id) && enabled,
  })
}

export function useCreateItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload) => itemService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['items'] })
      qc.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useUpdateItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) => itemService.update(id, payload),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ['items'] })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ITEM(variables.id) })
      qc.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useUpdateItemStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }) => itemService.updateStatus(id, active),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['items'] })
    },
  })
}
