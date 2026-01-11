import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getUserInfo } from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const role = ref(localStorage.getItem('role') || '') // 存储角色标识
  const username = ref(localStorage.getItem('username') || '')

  function setToken(val: string) {
    token.value = val
    localStorage.setItem('token', val)
  }

  function setUserInfo(user: any) {
    role.value = user.roleKey || user.role || '' // 兼容 roleKey 或 role
    username.value = user.username
    localStorage.setItem('role', role.value)
    localStorage.setItem('username', user.username)
  }

  function clearUserInfo() {
    token.value = ''
    role.value = ''
    username.value = ''
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('username')
  }

  async function fetchUserInfo() {
    try {
      const res = await getUserInfo()
      if (res.data) {
        setUserInfo(res.data)
      }
    } catch (error) {
      console.error('Fetch user info failed', error)
    }
  }

  return {
    token,
    role,
    username,
    setToken,
    setUserInfo,
    clearUserInfo,
    fetchUserInfo
  }
})
