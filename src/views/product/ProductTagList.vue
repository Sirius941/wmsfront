<template>
  <div class="page-wrapper">
    <div class="search-section">
      <el-input
        v-model="searchQuery.tagName"
        placeholder="标签名称"
        style="width: 200px; margin-right: 10px"
        clearable
      />
      <el-input
        v-model="searchQuery.tagCode"
        placeholder="标签编码"
        style="width: 200px; margin-right: 10px"
        clearable
      />
      <el-select v-model="searchQuery.status" placeholder="状态" style="width: 150px; margin-right: 10px" clearable>
          <el-option label="启用" :value="1" />
          <el-option label="禁用" :value="0" />
      </el-select>

      <el-button type="primary" class="blue-btn" @click="handleSearch">搜索</el-button>
      <el-button @click="resetSearch">重置</el-button>
      <el-button type="primary" class="blue-btn create-btn" @click="handleCreate">创建标签</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" style="width: 100%; margin-top: 20px" border>
      <el-table-column prop="tagCode" label="标签编码" min-width="150" />
      <el-table-column prop="tagName" label="标签名称" min-width="150" />
      <el-table-column prop="color" label="颜色" width="100">
         <template #default="scope">
             <div :style="{backgroundColor: scope.row.color, width: '20px', height: '20px', borderRadius: '4px'}"></div>
         </template>
      </el-table-column>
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

    <ProductTagDialog ref="dialogRef" @save="onSave" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ProductTagDialog from './ProductTagDialog.vue'
import { getProductTagPage, deleteProductTag, saveProductTag } from '@/api/product-tag'

const dialogRef = ref<any>(null)
const searchQuery = reactive({ tagName: '', tagCode: '', status: '' as any })
const pageSize = ref(10)
const currentPage = ref(1)
const total = ref(0)
const tableData = ref<any[]>([])
const loading = ref(false)

const handleSearch = async () => {
  loading.value = true
  try {
     const params = {
          page: currentPage.value,
          pageSize: pageSize.value,
          tagName: searchQuery.tagName || undefined,
          tagCode: searchQuery.tagCode || undefined,
          status: searchQuery.status === '' ? undefined : searchQuery.status
      }
      const res = await getProductTagPage(params)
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
  Object.assign(searchQuery, { tagName: '', tagCode: '', status: '' })
  handleSearch()
}

const handlePageChange = (page: number) => {
    currentPage.value = page
    handleSearch()
}

const handleCreate = () => dialogRef.value.open()
const handleEdit = (row: any) => dialogRef.value.edit(row)

const handleDelete = (row: any) => {
    ElMessageBox.confirm(`确定删除标签 ${row.tagName}?`).then(async() => {
        try {
            await deleteProductTag(row.id)
            ElMessage.success('删除成功')
            handleSearch()
        } catch(e) { console.error(e) }
    })
}

const onSave = async (formData: any) => {
  try {
      await saveProductTag(formData)
      ElMessage.success(formData.id ? '更新成功' : '创建成功')
      handleSearch()
  } catch(e) { console.error(e) }
}

onMounted(() => handleSearch())
</script>

<style scoped>
.page-wrapper { padding: 20px; background: #fff; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; }
.create-btn { float: right; }
</style>
