import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { settingsService } from '@/services/settingsService'
import { QUERY_KEYS } from '@/lib/constants'

export function useSettings() {
  return useQuery({
    queryKey: QUERY_KEYS.SETTINGS,
    queryFn: () => settingsService.get(),
    staleTime: 5 * 60 * 1000,
  })
}

export function useUpdateSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload) => settingsService.update(payload),
    onSuccess: (data) => {
      qc.setQueryData(QUERY_KEYS.SETTINGS, data)
      qc.invalidateQueries({ queryKey: QUERY_KEYS.SETTINGS })
    },
  })
}
