import request from '@/utils/request'

export function saveCategory(data: any) {
  return request({
    url: '/category/save',
    method: 'post',
    data,
  })
}

export function updateCategoryStatus(id: number, status: number) {
  return request({
    url: `/category/status/${id}/${status}`,
    method: 'post',
  })
}

export function getCategory(id: number) {
  return request({
    url: `/category/${id}`,
    method: 'get',
  })
}

export function deleteCategory(id: number) {
  return request({
    url: `/category/${id}`,
    method: 'delete',
  })
}

export function getCategoryPage(params: any) {
  return request({
    url: '/category/page',
    method: 'get',
    params,
  })
}

export function getCategoryList() {
  return request({
    url: '/category/list',
    method: 'get',
  })
}
