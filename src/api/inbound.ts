import request from '@/utils/request'

export function saveInbound(data: any) {
  return request({
    url: '/inbound/save',
    method: 'post',
    data,
  })
}

export function getInboundPage(params: any) {
  return request({
    url: '/inbound/page',
    method: 'get',
    params,
  })
}

export function getInbound(id: number) {
  return request({
    url: `/inbound/${id}`,
    method: 'get',
  })
}

export function deleteInbound(id: number) {
  return request({
    url: `/inbound/${id}`,
    method: 'delete',
  })
}
