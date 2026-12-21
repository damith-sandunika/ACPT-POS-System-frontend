import api from '@/lib/axios'

export const customerService = {
  async list(params = {}) {
    const query = {
      page: params.page ?? 0,
      size: params.size ?? 20,
    }
    if (params.search) query.search = params.search
    const { data } = await api.get('/customers', { params: query })
    return data
  },

  async getById(id) {
    const { data } = await api.get(`/customers/${id}`)
    return data
  },

  async create(payload) {
    const { data } = await api.post('/customers', payload)
    return data
  },

  async update(id, payload) {
    const { data } = await api.put(`/customers/${id}`, payload)
    return data
  },

  async getOrders(id, params = {}) {
    const query = {
      page: params.page ?? 0,
      size: params.size ?? 20,
    }
    const { data } = await api.get(`/customers/${id}/orders`, { params: query })
    return data
  },
}
