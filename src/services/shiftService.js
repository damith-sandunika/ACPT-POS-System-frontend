import api from '@/lib/axios'

export const shiftService = {
  async getCurrent() {
    const res = await api.get('/shifts/current')
    if (res.status === 204 || !res.data) return null
    return res.data
  },

  async open(payload) {
    const { data } = await api.post('/shifts/open', payload)
    return data
  },

  async addCashMovement(id, payload) {
    const { data } = await api.post(`/shifts/${id}/cash-movement`, payload)
    return data
  },

  async close(id, payload) {
    const { data } = await api.post(`/shifts/${id}/close`, payload)
    return data
  },

  async list(params = {}) {
    const query = {}
    if (params.from) query.from = params.from
    if (params.to) query.to = params.to
    if (params.userId && params.userId !== 'ALL') query.userId = params.userId
    const { data } = await api.get('/shifts', { params: query })
    return data
  },

  async getById(id) {
    const { data } = await api.get(`/shifts/${id}`)
    return data
  },
}
