import request from '@/utils/request'

export function savePickTask(data: any) {
  return request({
    url: '/pick-task/save',
    method: 'post',
    data,
  })
}

export function completePickTask(id: number) {
  return request({
    url: `/pick-task/complete/${id}`,
    method: 'post',
  })
}

export function getPickTaskPage(params: any) {
  return request({
    url: '/pick-task/page',
    method: 'get',
    params,
  })
}

export function deletePickTask(id: number) {
  return request({
    url: `/pick-task/${id}`,
    method: 'delete',
  })
}
