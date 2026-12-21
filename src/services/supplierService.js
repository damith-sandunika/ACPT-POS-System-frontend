import api from '@/lib/axios'

export const supplierService = {
  async list(params = {}) {
    const query = {}
    if (params.search) query.search = params.search
    if (params.active !== undefined && params.active !== '' && params.active !== 'ALL') {
      query.active = params.active
    }
    const { data } = await api.get('/suppliers', { params: query })
    return data
  },

  async create(payload) {
    const { data } = await api.post('/suppliers', payload)
    return data
  },

  async update(id, payload) {
    const { data } = await api.put(`/suppliers/${id}`, payload)
    return data
  },

  async updateStatus(id, active) {
    const { data } = await api.patch(`/suppliers/${id}/status`, { active })
    return data
  },
}
