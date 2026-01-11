import request from '@/utils/request'

export function saveWarehouse(data: any) {
  return request({
    url: '/warehouse/save',
    method: 'post',
    data,
  })
}

export function updateWarehouseStatus(id: number, status: number) {
  return request({
    url: `/warehouse/status/${id}/${status}`,
    method: 'post',
  })
}

export function getWarehouse(id: number) {
  return request({
    url: `/warehouse/${id}`,
    method: 'get',
  })
}

export function deleteWarehouse(id: number) {
  return request({
    url: `/warehouse/${id}`,
    method: 'delete',
  })
}

export function getWarehousePage(params: any) {
  return request({
    url: '/warehouse/page',
    method: 'get',
    params,
  })
}

export function getWarehouseList() {
  return request({
    url: '/warehouse/list',
    method: 'get',
  })
}
