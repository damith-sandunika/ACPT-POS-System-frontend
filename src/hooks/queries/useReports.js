import { useQuery } from '@tanstack/react-query'
import { reportService } from '@/services/reportService'
import { QUERY_KEYS } from '@/lib/constants'

export function useDashboard() {
  return useQuery({
    queryKey: QUERY_KEYS.DASHBOARD,
    queryFn: () => reportService.getDashboard(),
  })
}

export function useLowStockReport() {
  return useQuery({
    queryKey: QUERY_KEYS.LOW_STOCK_REPORT,
    queryFn: () => reportService.getLowStock(),
  })
}

export function useRevenueReport(period, params) {
  return useQuery({
    queryKey: QUERY_KEYS.REVENUE_REPORT(period, params),
    queryFn: () => {
      if (period === 'DAILY') return reportService.getDailyRevenue(params.date)
      if (period === 'WEEKLY') return reportService.getWeeklyRevenue(params.date)
      return reportService.getMonthlyRevenue(params.year, params.month)
    },
    enabled: Boolean(
      (period === 'DAILY' && params.date) ||
        (period === 'WEEKLY' && params.date) ||
        (period === 'MONTHLY' && params.year && params.month)
    ),
  })
}

export function useItemSalesReport(from, to) {
  return useQuery({
    queryKey: QUERY_KEYS.ITEM_SALES_REPORT({ from, to }),
    queryFn: () => reportService.getItemSales({ from, to }),
    enabled: Boolean(from && to),
  })
}
