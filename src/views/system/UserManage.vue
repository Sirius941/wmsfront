<template>
  <div class="system-container">
    <el-card shadow="never" class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="用户名">
          <el-input v-model="searchForm.username" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleSearch">搜索</el-button>
          <el-button icon="Refresh" @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <el-button type="primary" icon="Plus" @click="handleAdd">新增用户</el-button>
        </div>
      </template>

      <el-table :data="userData" border stripe v-loading="loading">
        <el-table-column prop="username" label="登录名" />
        <el-table-column prop="realName" label="真实姓名" />
        <el-table-column prop="roleKey" label="角色">
          <template #default="scope">
            <el-tag effect="plain">{{ roleMap[scope.row.roleKey] || scope.row.roleKey }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-switch 
                :model-value="scope.row.status" 
                :active-value="1" 
                :inactive-value="0"
                @change="handleStatusChange(scope.row)" 
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

       <div class="pagination-container" style="margin-top: 20px; text-align: right">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="handleSearch"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑用户' : '新增用户'" width="500px">
      <el-form :model="userForm" label-width="80px">
        <el-form-item label="用户名" required><el-input v-model="userForm.username" :disabled="isEdit"/></el-form-item>
        <el-form-item label="密码" :required="!isEdit">
            <el-input v-model="userForm.password" type="password" show-password placeholder="不修改请留空" />
        </el-form-item>
        <el-form-item label="真实姓名"><el-input v-model="userForm.realName" /></el-form-item>
        <el-form-item label="分配角色" required>
          <el-select v-model="userForm.roleKey" style="width: 100%">
            <el-option label="平台管理员" value="admin" />
            <el-option label="产品管理员" value="product_manager" />
            <el-option label="仓库管理员" value="asset_manager" />
            <el-option label="拣货员" value="picker" />
            <el-option label="收货员" value="receiver" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" required>
            <el-radio-group v-model="userForm.status">
                <el-radio :label="1">启用</el-radio>
                <el-radio :label="0">禁用</el-radio>
            </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUserPage, saveUser, deleteUser } from '@/api/user'

const searchForm = reactive({ username: '', status: '' })
const userData = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const roleMap: Record<string, string> = { 
  'admin': '平台管理员', 
  'product_manager': '产品管理员', 
  'asset_manager': '仓库管理员',
  'picker': '拣货员',
  'receiver': '收货员'
}

const dialogVisible = ref(false)
const isEdit = ref(false)
const userForm = reactive({ id: undefined, username: '', password: '', realName: '', roleKey: 'picker', status: 1 })

const handleSearch = async () => {
    loading.value = true
    try {
        const res = await getUserPage({
            page: currentPage.value,
            pageSize: pageSize.value,
            username: searchForm.username || undefined,
            status: searchForm.status === '' ? undefined : searchForm.status
        })
        if(res?.data) {
            userData.value = res.data.records
            total.value = res.data.total
        }
    } catch(e) { console.error(e) }
    finally { loading.value = false }
}

const resetSearch = () => {
    searchForm.username = ''
    searchForm.status = ''
    handleSearch()
}

const handleAdd = () => { 
    isEdit.value = false; 
    Object.assign(userForm, { id: undefined, username: '', password: '', realName: '', roleKey: 'operator', status: 1 })
    dialogVisible.value = true 
}

const handleEdit = (row: any) => { 
    isEdit.value = true; 
    Object.assign(userForm, { ...row, password: '' }); // Don't show password
    dialogVisible.value = true 
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确定删除该用户吗？', '警告', { type: 'warning' }).then(async () => {
    await deleteUser(row.id)
    ElMessage.success('操作成功')
    handleSearch()
  })
}

const handleStatusChange = async (row: any) => {
    const newStatus = row.status === 1 ? 0 : 1
    // Usually status change is immediate, so we call save
    try {
        await saveUser({ id: row.id, status: newStatus })
        row.status = newStatus
        ElMessage.success('状态已更新')
    } catch(e) {
        // revert if fail?
        handleSearch() // reload to be safe
    }
}

const submitForm = async () => { 
    if(!userForm.username || !userForm.roleKey) return ElMessage.error('请填写必填项')
    if(!isEdit.value && !userForm.password) return ElMessage.error('新建用户必须设置密码')

    try {
        await saveUser(userForm)
        ElMessage.success('保存成功')
        dialogVisible.value = false; 
        handleSearch()
    } catch(e) { console.error(e) }
}

onMounted(() => handleSearch())
</script>