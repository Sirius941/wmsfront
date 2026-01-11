<template>
  <div class="page-wrapper">
    <div class="search-section">
      <el-input
        v-model="searchQuery.categoryName"
        placeholder="分类名称"
        style="width: 200px; margin-right: 10px"
        clearable
      />
      <el-input
        v-model="searchQuery.categoryCode"
        placeholder="分类编号"
        style="width: 200px; margin-right: 10px"
        clearable
      />
      <el-select v-model="searchQuery.status" placeholder="状态" style="width: 150px; margin-right: 10px" clearable>
          <el-option label="启用" :value="1" />
          <el-option label="禁用" :value="0" />
      </el-select>

      <el-button type="primary" @click="handleSearch" class="blue-btn">搜索</el-button>
      <el-button @click="resetSearch">重置</el-button>
      <el-button type="primary" class="blue-btn create-btn" @click="handleCreate">创建分类</el-button>
    </div>

    <el-table
      v-loading="loading"
      :data="tableData"
      style="width: 100%; margin-top: 20px"
      border
    >
      <el-table-column prop="categoryCode" label="分类编号" min-width="150" />
      <el-table-column prop="categoryName" label="分类名称" min-width="200" />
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

    <div style="display: flex; justify-content: flex-end; margin-top: 10px;">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="total"
            layout="prev, pager, next"
            @current-change="handlePageChange"
        />
    </div>

    <CategoryDialog ref="dialogRef" @save="onSave" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import CategoryDialog from './CategoryDialog.vue'
import { getCategoryPage, deleteCategory, saveCategory } from '@/api/category'

const dialogRef = ref<any>(null)
const searchQuery = reactive({ categoryName: '', categoryCode: '', status: '' as any })

const tableData = ref<any[]>([])
const loading = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const handleSearch = async () => {
    loading.value = true
    try {
        const params = {
            page: currentPage.value,
            pageSize: pageSize.value,
            categoryName: searchQuery.categoryName || undefined,
            categoryCode: searchQuery.categoryCode || undefined,
            status: searchQuery.status === '' ? undefined : searchQuery.status
        }
        const res = await getCategoryPage(params)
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
  Object.assign(searchQuery, { categoryName: '', categoryCode: '', status: '' })
  handleSearch()
}

// 交互函数
const handleCreate = () => dialogRef.value.open()
const handleEdit = (row: any) => dialogRef.value.edit(row)

const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定删除分类 "${row.categoryName}"？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
      try {
        await deleteCategory(row.id)
        ElMessage.success('删除成功')
        handleSearch()
      } catch(e) { console.error(e) }
  })
}

const onSave = async (data: any) => {
    try {
        await saveCategory(data)
        ElMessage.success(data.id ? '更新成功' : '创建成功')
        handleSearch()
    } catch(e) { console.error(e) }
}

const handlePageChange = (page: number) => {
    currentPage.value = page
    handleSearch()
}

onMounted(() => handleSearch())
</script>

<style scoped>
.page-wrapper { padding: 20px; background: #fff; min-height: 100%; }
.search-section { display: flex; align-items: center; margin-bottom: 20px; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; }
.create-btn { margin-left: auto; }
</style>
