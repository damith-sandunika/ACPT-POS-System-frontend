import api from '@/lib/axios'

export const ingredientService = {
  async list(params = {}) {
    const query = {}
    if (params.search) query.search = params.search
    if (params.active !== undefined && params.active !== '' && params.active !== 'ALL') {
      query.active = params.active
    }
    const { data } = await api.get('/ingredients', { params: query })
    return data
  },

  async getById(id) {
    const { data } = await api.get(`/ingredients/${id}`)
    return data
  },

  async create(payload) {
    const { data } = await api.post('/ingredients', payload)
    return data
  },

  async update(id, payload) {
    const { data } = await api.put(`/ingredients/${id}`, payload)
    return data
  },

  async adjustStock(id, payload) {
    const { data } = await api.post(`/ingredients/${id}/adjustments`, payload)
    return data
  },

  async getMovements(id, params = {}) {
    const query = {}
    if (params.from) query.from = params.from
    if (params.to) query.to = params.to
    const { data } = await api.get(`/ingredients/${id}/movements`, { params: query })
    return data
  },
}
