import api from '@/lib/axios'

export const userService = {
  async list() {
    const { data } = await api.get('/users')
    return data
  },

  async getById(id) {
    const { data } = await api.get(`/users/${id}`)
    return data
  },

  async create(payload) {
    const { data } = await api.post('/users', payload)
    return data
  },

  async update(id, payload) {
    const { data } = await api.put(`/users/${id}`, payload)
    return data
  },

  async updateStatus(id, active) {
    const { data } = await api.patch(`/users/${id}/status`, { active })
    return data
  },

  async resetPassword(id, newPassword) {
    await api.put(`/users/${id}/reset-password`, { newPassword })
  },
}
