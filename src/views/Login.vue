<template>
  <div class="login-container">
    <el-card class="login-card">
      <template #header>
        <div class="login-header">
          <h2>WMS 管理系统</h2>
        </div>
      </template>
      <el-form :model="loginForm" :rules="rules" ref="loginFormRef" label-width="0px">
        <el-form-item prop="username">
          <el-input v-model="loginForm.username" :prefix-icon="User" placeholder="用户名" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            :prefix-icon="Lock"
            type="password"
            placeholder="密码"
            @keyup.enter="handleLogin"
            show-password
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" class="login-button" @click="handleLogin">
            登录
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { login } from '@/api/user'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref()
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return

  await loginFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true
      try {
        const res = await login(loginForm)
        console.log('登录返回:', res) // 调试日志

        let token = ''
        if (typeof res.data === 'string') {
            token = res.data
        } else if (res.data && typeof res.data === 'object') {
            // 尝试多种常见的 token 字段名
            token = res.data.token || res.data.accessToken || res.data.authorization || ''
            // 如果 data 本身就是 key-value 且之前 login 接口返回的是 User 对象，可能 token 不在这里
            // 如果后端直接返回 token 字符串但在 data 字段里，已经在上面第一步处理了
        }

        if (token) {
           userStore.setToken(token)
           // 登录成功后获取用户信息（角色）
           await userStore.fetchUserInfo()
           
           // 为了演示方便，如果后端没有返回 role，也可以根据用户名简单模拟（实际项目中不要这样做）
           if (!userStore.role) {
             const mockRole = loginForm.username // 假设用户名就是角色名（演示用）
             if (['admin', 'product_manager', 'asset_manager', 'picker', 'receiver'].includes(mockRole)) {
               userStore.role = mockRole
               localStorage.setItem('role', mockRole)
             }
           }

           ElMessage.success('登录成功')
           router.push('/')
        } else {
           console.error('未找到 Token 字段', res)
           ElMessage.error('登录失败: 获取 Token 异常')
        }
      } catch (error) {
        console.error(error)
        // request.ts 已经处理了错误提示
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #2d3a4b;
}

.login-card {
  width: 400px;
}

.login-header {
  text-align: center;
}

.login-button {
  width: 100%;
}
</style>
