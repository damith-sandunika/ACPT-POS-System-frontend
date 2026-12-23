import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ingredientService } from '@/services/ingredientService'
import { QUERY_KEYS } from '@/lib/constants'

export function useIngredients(params = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.INGREDIENTS(params),
    queryFn: () => ingredientService.list(params),
  })
}

export function useIngredientMovements(id, params = {}, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.INGREDIENT_MOVEMENTS(id, params),
    queryFn: () => ingredientService.getMovements(id, params),
    enabled: Boolean(id) && enabled,
  })
}

export function useCreateIngredient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload) => ingredientService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ingredients'] })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.LOW_STOCK_REPORT })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.DASHBOARD })
    },
  })
}

export function useUpdateIngredient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) => ingredientService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ingredients'] })
      qc.invalidateQueries({ queryKey: ['items'] })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.LOW_STOCK_REPORT })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.DASHBOARD })
    },
  })
}

export function useAdjustStock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) => ingredientService.adjustStock(id, payload),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ['ingredients'] })
      qc.invalidateQueries({ queryKey: ['ingredients', variables.id, 'movements'] })
      qc.invalidateQueries({ queryKey: ['items'] })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.LOW_STOCK_REPORT })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.DASHBOARD })
    },
  })
}
