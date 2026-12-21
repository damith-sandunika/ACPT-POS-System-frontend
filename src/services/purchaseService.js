import api from '@/lib/axios'

export const purchaseService = {
  async list(params = {}) {
    const query = {
      page: params.page ?? 0,
      size: params.size ?? 20,
      sort: params.sort ?? 'purchaseDate,desc',
    }
    if (params.supplierId && params.supplierId !== 'ALL') {
      query.supplierId = params.supplierId
    }
    if (params.paymentStatus && params.paymentStatus !== 'ALL') {
      query.paymentStatus = params.paymentStatus
    }
    if (params.from) query.from = params.from
    if (params.to) query.to = params.to

    const { data } = await api.get('/purchases', { params: query })
    return data
  },

  async getById(id) {
    const { data } = await api.get(`/purchases/${id}`)
    return data
  },

  async create(payload) {
    const { data } = await api.post('/purchases', payload)
    return data
  },

  async recordPayment(id, additionalAmount) {
    const { data } = await api.patch(`/purchases/${id}/payment`, { additionalAmount })
    return data
  },
}
