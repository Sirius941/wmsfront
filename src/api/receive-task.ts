import request from '@/utils/request'

export function saveReceiveTask(data: any) {
  return request({
    url: '/receive-task/save',
    method: 'post',
    data,
  })
}

export function completeReceiveTask(data: any) {
  return request({
    url: `/receive-task/complete`,
    method: 'post',
    data,
  })
}

export function getReceiveTaskPage(params: any) {
  return request({
    url: '/receive-task/page',
    method: 'get',
    params,
  })
}

export function getReceiveTask(id: number) {
  return request({
    url: `/receive-task/${id}`,
    method: 'get',
  })
}

export function deleteReceiveTask(id: number) {
  return request({
    url: `/receive-task/${id}`,
    method: 'delete',
  })
}

export function cancelReceiveTask(id: number) {
  return request({
    url: `/receive-task/cancel/${id}`,
    method: 'post',
  })
}

export function getRecommendedLocation(productId: number) {
  return request({
    url: `/receive-task/recommend-location/${productId}`,
    method: 'get',
  })
}
