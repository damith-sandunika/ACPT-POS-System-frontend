import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { tableService } from '@/services/tableService'
import { QUERY_KEYS } from '@/lib/constants'

export function useTables(params = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.TABLES(params),
    queryFn: () => tableService.list(params),
  })
}

export function useCreateTable() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload) => tableService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tables'] })
    },
  })
}

export function useUpdateTable() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) => tableService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tables'] })
    },
  })
}

export function useDeleteTable() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => tableService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tables'] })
    },
  })
}
