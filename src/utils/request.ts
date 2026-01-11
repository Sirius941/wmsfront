import axios from 'axios'
import { ElMessage } from 'element-plus'

// 创建 axios 实例
const service = axios.create({
  baseURL: '/api', // 使用代理，请求 /api/... 会被转发到后端
  timeout: 5000, // 请求超时时间
})

// request 拦截器
service.interceptors.request.use(
  (config) => {
    // 在发送请求之前做些什么
    // 例如：config.headers['Authorization'] = 'Bearer ' + getToken()
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['token'] = token
      config.headers['Authorization'] = token // 尝试直接作为 Authorization 如果后端需要 Bearer 前缀，需在登录处处理或此处判断
    }
    return config
  },
  (error) => {
    // 对请求错误做些什么
    console.log(error) // for debug
    return Promise.reject(error)
  },
)

// response 拦截器
service.interceptors.response.use(
  (response) => {
    const res = response.data
    // 如果返回的状态码不是 200，说明接口报错
    // 注意：这里根据后端实际返回的数据结构进行调整，OpenAPI 显示 ResultObject 类似结构
    if (res.code !== 200) {
      ElMessage({
        message: res.message || 'Error',
        type: 'error',
        duration: 5 * 1000,
      })
      return Promise.reject(new Error(res.message || 'Error'))
    } else {
      return res
    }
  },
  (error) => {
    console.log('err' + error) // for debug
    if (error.response && error.response.status === 401) {
      ElMessage({
        message: '登录已过期，请重新登录',
        type: 'error',
        duration: 2000,
      })
      localStorage.removeItem('token')
      // Redirect to login using window.location to ensure full reload or use router if available,
      // but router is not easily accessible here without circular dependency issues with some setups.
      // Using window.location is safe.
      setTimeout(() => {
        window.location.href = '/login'
      }, 1000)
    } else {
      ElMessage({
        message: error.message,
        type: 'error',
        duration: 5 * 1000,
      })
    }
    return Promise.reject(error)
  },
)

export default service
