import request from '@/utils/request'

export function login(data: any) {
  return request({
    url: '/user/login',
    method: 'post',
    data,
  })
}

export function getUserInfo() {
  return request({
    url: '/user/info',
    method: 'get',
  })
}

export function saveUser(data: any) {
  return request({
    url: '/user/save',
    method: 'post',
    data,
  })
}

export function getUserPage(params: any) {
  return request({
    url: '/user/page',
    method: 'get',
    params,
  })
}

export function deleteUser(id: number) {
  return request({
    url: `/user/${id}`,
    method: 'delete',
  })
}
