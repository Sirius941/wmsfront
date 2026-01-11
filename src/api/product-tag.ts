import request from '@/utils/request'

export function saveProductTag(data: any) {
  return request({
    url: '/product-tag/save',
    method: 'post',
    data,
  })
}

export function updateProductTagStatus(id: number, status: number) {
  return request({
    url: `/product-tag/status/${id}/${status}`,
    method: 'post',
  })
}

export function getProductTag(id: number) {
  return request({
    url: `/product-tag/${id}`,
    method: 'get',
  })
}

export function deleteProductTag(id: number) {
  return request({
    url: `/product-tag/${id}`,
    method: 'delete',
  })
}

export function getProductTagPage(params: any) {
  return request({
    url: '/product-tag/page',
    method: 'get',
    params,
  })
}

export function getProductTagList() {
  return request({
    url: '/product-tag/list',
    method: 'get',
  })
}
