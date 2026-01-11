import request from '@/utils/request'

export function getHomeStats() {
  return request({
    url: '/home/stats',
    method: 'get',
  })
}

export function getChartData() {
  return request({
    url: '/home/chart-data',
    method: 'get',
  })
}
