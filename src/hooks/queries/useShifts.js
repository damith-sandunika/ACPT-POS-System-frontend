import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { shiftService } from '@/services/shiftService'
import { QUERY_KEYS } from '@/lib/constants'

function invalidateShifts(qc, id) {
  qc.invalidateQueries({ queryKey: ['shifts'] })
  if (id) {
    qc.invalidateQueries({ queryKey: QUERY_KEYS.SHIFT(id) })
  }
}

export function useCurrentShift() {
  return useQuery({
    queryKey: QUERY_KEYS.CURRENT_SHIFT,
    queryFn: () => shiftService.getCurrent(),
  })
}

export function useShifts(params = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.SHIFTS(params),
    queryFn: () => shiftService.list(params),
  })
}

export function useShift(id) {
  return useQuery({
    queryKey: QUERY_KEYS.SHIFT(id),
    queryFn: () => shiftService.getById(id),
    enabled: Boolean(id),
  })
}

export function useOpenShift() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload) => shiftService.open(payload),
    onSuccess: (data) => invalidateShifts(qc, data?.id),
  })
}

export function useAddCashMovement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) => shiftService.addCashMovement(id, payload),
    onSuccess: (_data, vars) => invalidateShifts(qc, vars.id),
  })
}

export function useCloseShift() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) => shiftService.close(id, payload),
    onSuccess: (_data, vars) => invalidateShifts(qc, vars.id),
  })
}
