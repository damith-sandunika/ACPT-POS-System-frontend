import api from '@/lib/axios'

export const orderService = {
  async calculate(payload) {
    const { data } = await api.post('/orders/calculate', payload)
    return data
  },

  async create(payload) {
    const { data } = await api.post('/orders', payload)
    return data
  },

  async update(id, payload) {
    const { data } = await api.put(`/orders/${id}`, payload)
    return data
  },

  async list(params = {}) {
    const query = {
      page: params.page ?? 0,
      size: params.size ?? 20,
      sort: params.sort ?? 'createdAt,desc',
    }
    if (params.from) query.from = params.from
    if (params.to) query.to = params.to
    if (params.status && params.status !== 'ALL') query.status = params.status
    if (params.type && params.type !== 'ALL') query.type = params.type
    if (params.cashierId && params.cashierId !== 'ALL') query.cashierId = params.cashierId
    if (params.paymentMethod && params.paymentMethod !== 'ALL') {
      query.paymentMethod = params.paymentMethod
    }
    if (params.search) query.search = params.search

    const { data } = await api.get('/orders', { params: query })
    return data
  },

  async getById(id) {
    const { data } = await api.get(`/orders/${id}`)
    return data
  },

  async pay(id, payload) {
    const { data } = await api.post(`/orders/${id}/pay`, payload)
    return data
  },

  async cancel(id, reason) {
    const { data } = await api.post(`/orders/${id}/cancel`, { reason })
    return data
  },

  async refund(id, reason) {
    const { data } = await api.post(`/orders/${id}/refund`, { reason })
    return data
  },

  async getReceipt(id) {
    const { data } = await api.get(`/orders/${id}/receipt`)
    return data
  },

  async getKot(id) {
    const { data } = await api.get(`/orders/${id}/kot`)
    return data
  },
}
