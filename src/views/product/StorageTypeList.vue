<template>
  <div class="page-wrapper">
    <div class="search-section">
      <el-input
        v-model="searchQuery.typeName"
        placeholder="类型名称"
        style="width: 200px; margin-right: 10px"
        clearable
      />
      <el-input
        v-model="searchQuery.typeCode"
        placeholder="类型编码"
        style="width: 200px; margin-right: 10px"
        clearable
      />
      <el-select v-model="searchQuery.status" placeholder="状态" style="width: 150px; margin-right: 10px" clearable>
          <el-option label="启用" :value="1" />
          <el-option label="禁用" :value="0" />
      </el-select>

      <el-button type="primary" @click="handleSearch" class="blue-btn">搜索</el-button>
      <el-button @click="resetSearch">重置</el-button>
      <el-button type="primary" class="blue-btn create-btn" @click="handleCreate">创建存放类型</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" style="width: 100%; margin-top: 20px" border>
      <el-table-column prop="typeCode" label="类型编码" min-width="150" />
      <el-table-column prop="typeName" label="类型名称" min-width="120" />
      <el-table-column prop="status" label="状态" width="100">
           <template #default="scope">
                <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                    {{ scope.row.status === 1 ? '启用' : '禁用' }}
                </el-tag>
           </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        layout="prev, pager, next"
        :total="total"
        @current-change="handlePageChange"
      />
    </div>

    <StorageTypeDialog ref="dialogRef" @save="onSave" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import StorageTypeDialog from './StorageTypeDialog.vue'
import { getStorageTypePage, deleteStorageType, saveStorageType } from '@/api/storage-type'

const dialogRef = ref<any>(null)
const searchQuery = reactive({ typeName: '', typeCode: '', status: '' as any })
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const tableData = ref<any[]>([])
const loading = ref(false)

const handleSearch = async () => {
  loading.value = true
  try {
      const params = {
          page: currentPage.value,
          pageSize: pageSize.value,
          typeName: searchQuery.typeName || undefined,
          typeCode: searchQuery.typeCode || undefined,
          status: searchQuery.status === '' ? undefined : searchQuery.status
      }
      const res = await getStorageTypePage(params)
      if (res && res.data) {
          tableData.value = res.data.records
          total.value = res.data.total
      } else {
          tableData.value = []
          total.value = 0
      }
  } catch(e) { console.error(e) }
  finally { loading.value = false }
}

const resetSearch = () => {
  Object.assign(searchQuery, { typeName: '', typeCode: '', status: '' })
  handleSearch()
}

const handlePageChange = (page: number) => {
    currentPage.value = page
    handleSearch()
}

const handleCreate = () => dialogRef.value.open()
const handleEdit = (row: any) => dialogRef.value.edit(row)

const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定删除存放类型 "${row.typeName}" 吗？`, '警告', { type: 'warning' }).then(async () => {
    try {
        await deleteStorageType(row.id)
        ElMessage.success('删除成功')
        handleSearch()
    } catch(e) { console.error(e) }
  })
}

const onSave = async (formData: any) => {
  try {
      await saveStorageType(formData)
      ElMessage.success(formData.id ? '更新成功' : '创建成功')
      handleSearch()
  } catch(e) { console.error(e) }
}

onMounted(() => handleSearch())
</script>

<style scoped>
.page-wrapper { padding: 20px; background: #fff; min-height: 100%; }
.search-section { display: flex; align-items: center; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; color: white; }
.create-btn { margin-left: auto; }
.pagination-container { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>
