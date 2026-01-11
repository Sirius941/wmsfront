import request from '@/utils/request'

export function saveOutbound(data: any) {
  return request({
    url: '/outbound/save',
    method: 'post',
    data,
  })
}

export function getOutboundPage(params: any) {
  return request({
    url: '/outbound/page',
    method: 'get',
    params,
  })
}

export function getOutbound(id: number) {
  return request({
    url: `/outbound/${id}`,
    method: 'get',
  })
}

export function deleteOutbound(id: number) {
  return request({
    url: `/outbound/${id}`,
    method: 'delete',
  })
}
