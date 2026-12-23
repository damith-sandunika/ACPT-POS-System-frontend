import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { userService } from '@/services/userService'
import { QUERY_KEYS } from '@/lib/constants'

export function useUsers() {
  return useQuery({
    queryKey: QUERY_KEYS.USERS,
    queryFn: () => userService.list(),
  })
}

export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload) => userService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.USERS })
    },
  })
}

export function useUpdateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) => userService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.USERS })
    },
  })
}

export function useUpdateUserStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }) => userService.updateStatus(id, active),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.USERS })
    },
  })
}

export function useResetUserPassword() {
  return useMutation({
    mutationFn: ({ id, newPassword }) => userService.resetPassword(id, newPassword),
  })
}
