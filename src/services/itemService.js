import api from '@/lib/axios'

export const itemService = {
  async list(params = {}) {
    const query = {}
    if (params.categoryId && params.categoryId !== 'ALL') query.categoryId = params.categoryId
    if (params.search) query.search = params.search
    if (params.active !== undefined && params.active !== '' && params.active !== 'ALL') {
      query.active = params.active
    }
    const { data } = await api.get('/items', { params: query })
    return data
  },

  async getById(id) {
    const { data } = await api.get(`/items/${id}`)
    return data
  },

  async create(payload) {
    const { data } = await api.post('/items', payload)
    return data
  },

  async update(id, payload) {
    const { data } = await api.put(`/items/${id}`, payload)
    return data
  },

  async updateStatus(id, active) {
    const { data } = await api.patch(`/items/${id}/status`, { active })
    return data
  },
}
