import api from '@/lib/axios'

export const reportService = {
  async getLowStock() {
    const { data } = await api.get('/reports/low-stock')
    return data
  },

  async getDailyRevenue(date) {
    const { data } = await api.get('/reports/revenue/daily', { params: { date } })
    return data
  },

  async getWeeklyRevenue(date) {
    const { data } = await api.get('/reports/revenue/weekly', { params: { date } })
    return data
  },

  async getMonthlyRevenue(year, month) {
    const { data } = await api.get('/reports/revenue/monthly', {
      params: { year, month },
    })
    return data
  },

  async getItemSales({ from, to }) {
    const { data } = await api.get('/reports/items', { params: { from, to } })
    return data
  },

  async getDashboard() {
    const { data } = await api.get('/reports/dashboard')
    return data
  },
}
