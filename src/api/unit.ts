import request from '@/utils/request'

export function saveUnit(data: any) {
  return request({
    url: '/unit/save',
    method: 'post',
    data,
  })
}

export function updateUnitStatus(id: number, status: number) {
  return request({
    url: `/unit/status/${id}/${status}`,
    method: 'post',
  })
}

export function getUnit(id: number) {
  return request({
    url: `/unit/${id}`,
    method: 'get',
  })
}

export function deleteUnit(id: number) {
  return request({
    url: `/unit/${id}`,
    method: 'delete',
  })
}

export function getUnitPage(params: any) {
  return request({
    url: '/unit/page',
    method: 'get',
    params,
  })
}

export function getUnitList() {
  return request({
    url: '/unit/list',
    method: 'get',
  })
}
