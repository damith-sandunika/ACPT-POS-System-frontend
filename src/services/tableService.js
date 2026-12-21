import api from '@/lib/axios'

export const tableService = {
  async list(params = {}) {
    const query = {}
    if (params.active !== undefined && params.active !== '' && params.active !== 'ALL') {
      query.active = params.active
    }
    const { data } = await api.get('/tables', { params: query })
    return data
  },

  async create(payload) {
    const { data } = await api.post('/tables', payload)
    return data
  },

  async update(id, payload) {
    const { data } = await api.put(`/tables/${id}`, payload)
    return data
  },

  async remove(id) {
    await api.delete(`/tables/${id}`)
  },
}
