import request from '@/utils/request'

export function saveStorageType(data: any) {
  return request({
    url: '/storage-type/save',
    method: 'post',
    data,
  })
}

export function updateStorageTypeStatus(id: number, status: number) {
  return request({
    url: `/storage-type/status/${id}/${status}`,
    method: 'post',
  })
}

export function getStorageType(id: number) {
  return request({
    url: `/storage-type/${id}`,
    method: 'get',
  })
}

export function deleteStorageType(id: number) {
  return request({
    url: `/storage-type/${id}`,
    method: 'delete',
  })
}

export function getStorageTypePage(params: any) {
  return request({
    url: '/storage-type/page',
    method: 'get',
    params,
  })
}

export function getStorageTypeList() {
  return request({
    url: '/storage-type/list',
    method: 'get',
  })
}
