import request from '@/utils/request'

export function getInventorySummaryPage(params: any) {
  return request({
    url: '/inventory/summary-page',
    method: 'get',
    params,
  })
}

export function getInventoryPage(params: any) {
  return request({
    url: '/inventory/page',
    method: 'get',
    params,
  })
}
