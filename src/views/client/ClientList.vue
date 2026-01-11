<template>
  <div class="app-container">
    <div class="search-container">
      <el-form :inline="true" :model="queryParams" class="demo-form-inline">
        <el-form-item label="类型">
          <el-select v-model="queryParams.clientType" placeholder="全部" clearable style="width: 120px">
            <el-option label="供应商" :value="1" />
            <el-option label="客户" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="编号">
          <el-input v-model="queryParams.clientCode" placeholder="请输入编号" clearable />
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="queryParams.clientName" placeholder="请输入名称" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
          <el-button type="success" @click="handleAdd">新增</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table
      v-loading="loading"
      :data="clientList"
      row-key="id"
      border
    >
      <el-table-column prop="clientType" label="类型" width="100" align="center">
        <template #default="scope">
          <el-tag v-if="scope.row.clientType === 1" type="warning">供应商</el-tag>
          <el-tag v-else-if="scope.row.clientType === 2" type="success">客户</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="clientCode" label="编号" min-width="120" />
      <el-table-column prop="clientName" label="名称" min-width="150" />
      <el-table-column prop="contactPerson" label="联系人" width="120" />
      <el-table-column prop="phone" label="联系电话" width="120" />
      <el-table-column prop="email" label="邮箱" width="150" />
      <el-table-column prop="address" label="地址" min-width="150" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="80" align="center">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1" type="success">启用</el-tag>
          <el-tag v-else type="danger">禁用</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right" align="center">
        <template #default="scope">
          <el-button link type="primary" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-container">
      <el-pagination
        v-model:current-page="queryParams.current"
        v-model:page-size="queryParams.size"
        :page-sizes="[10, 20, 30, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <ClientDialog
      v-model="dialogVisible"
      :client-data="currentClient"
      @refresh="getList"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getClientPage, deleteClient } from '@/api/client'
import { ElMessage, ElMessageBox } from 'element-plus'
import ClientDialog from './ClientDialog.vue'

const loading = ref(false)
const clientList = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const currentClient = ref({})

const queryParams = reactive({
  current: 1,
  size: 10,
  clientCode: '',
  clientName: '',
  clientType: undefined,
})

const getList = async () => {
  loading.value = true
  try {
    const res = await getClientPage(queryParams)
    clientList.value = res.data.records
    total.value = res.data.total
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.current = 1
  getList()
}

const resetQuery = () => {
  queryParams.clientCode = ''
  queryParams.clientName = ''
  queryParams.clientType = undefined
  handleQuery()
}

const handleAdd = () => {
  currentClient.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  currentClient.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确认删除该客户/供应商?', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteClient(row.id)
    ElMessage.success('删除成功')
    getList()
  })
}

const handleSizeChange = (val: number) => {
  queryParams.size = val
  getList()
}

const handleCurrentChange = (val: number) => {
  queryParams.current = val
  getList()
}

onMounted(() => {
  getList()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
}
.search-container {
  margin-bottom: 20px;
}
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
