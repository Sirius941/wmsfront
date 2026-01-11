import request from '@/utils/request'

export function saveZone(data: any) {
  return request({
    url: '/zone/save',
    method: 'post',
    data,
  })
}

export function updateZoneStatus(id: number, status: number) {
  return request({
    url: `/zone/status/${id}/${status}`,
    method: 'post',
  })
}

export function getZone(id: number) {
  return request({
    url: `/zone/${id}`,
    method: 'get',
  })
}

export function deleteZone(id: number) {
  return request({
    url: `/zone/${id}`,
    method: 'delete',
  })
}

export function getZonePage(params: any) {
  return request({
    url: '/zone/page',
    method: 'get',
    params,
  })
}

export function getZoneList(warehouseId: number) {
  return request({
    url: `/zone/list/${warehouseId}`,
    method: 'get',
  })
}
