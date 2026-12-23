import api from '@/lib/axios'

export const categoryService = {
  async list(params = {}) {
    const query = {}
    if (params.active !== undefined && params.active !== '' && params.active !== 'ALL') {
      query.active = params.active
    }
    const { data } = await api.get('/categories', { params: query })
    return data
  },

  async create(payload) {
    const { data } = await api.post('/categories', payload)
    return data
  },

  async update(id, payload) {
    const { data } = await api.put(`/categories/${id}`, payload)
    return data
  },

  async remove(id) {
    await api.delete(`/categories/${id}`)
  },
}
