import request from '@/utils/request'

export function saveRack(data: any) {
  return request({
    url: '/rack/save',
    method: 'post',
    data,
  })
}

export function updateRackStatus(id: number, status: number) {
  return request({
    url: `/rack/status/${id}/${status}`,
    method: 'post',
  })
}

export function getRack(id: number) {
  return request({
    url: `/rack/${id}`,
    method: 'get',
  })
}

export function deleteRack(id: number) {
  return request({
    url: `/rack/${id}`,
    method: 'delete',
  })
}

export function getRackPage(params: any) {
  return request({
    url: '/rack/page',
    method: 'get',
    params,
  })
}

export function getRackList(zoneId: number) {
  return request({
    url: `/rack/list/${zoneId}`,
    method: 'get',
  })
}
