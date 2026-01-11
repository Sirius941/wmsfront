import request from '@/utils/request'

export function saveBin(data: any) {
  return request({
    url: '/bin/save',
    method: 'post',
    data,
  })
}

export function updateBinStatus(id: number, status: number) {
  return request({
    url: `/bin/status/${id}/${status}`,
    method: 'post',
  })
}

export function getBin(id: number) {
  return request({
    url: `/bin/${id}`,
    method: 'get',
  })
}

export function deleteBin(id: number) {
  return request({
    url: `/bin/${id}`,
    method: 'delete',
  })
}

export function getBinPage(params: any) {
  return request({
    url: '/bin/page',
    method: 'get',
    params,
  })
}
