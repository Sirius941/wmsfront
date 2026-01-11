import request from '@/utils/request'

export function saveProduct(data: any) {
  return request({
    url: '/product/save',
    method: 'post',
    data,
  })
}

export function updateProductStatus(id: number, status: number) {
  return request({
    url: `/product/status/${id}/${status}`,
    method: 'post',
  })
}

export function getProduct(id: number) {
  return request({
    url: `/product/${id}`,
    method: 'get',
  })
}

export function deleteProduct(id: number) {
  return request({
    url: `/product/${id}`,
    method: 'delete',
  })
}

export function getProductPage(params: any) {
  return request({
    url: '/product/page',
    method: 'get',
    params,
  })
}

export function getProductList() {
  return request({
    url: '/product/list',
    method: 'get',
  })
}
