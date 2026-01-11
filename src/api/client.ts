import request from '@/utils/request'

export function saveClient(data: any) {
  return request({
    url: '/client/save',
    method: 'post',
    data,
  })
}

export function getClientPage(params: any) {
  return request({
    url: '/client/page',
    method: 'get',
    params,
  })
}

export function getClientList(type: number) {
  return request({
    url: `/client/list/${type}`,
    method: 'get',
  })
}

export function deleteClient(id: number) {
  return request({
    url: `/client/${id}`,
    method: 'delete',
  })
}
