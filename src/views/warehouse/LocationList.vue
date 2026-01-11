<template>
  <div class="page-wrapper">
    <div class="warehouse-container">
      <div class="search-section">
        <el-row :gutter="10">
          <el-col :span="6">
            <el-input v-model="searchQuery.binCode" placeholder="库位编码" clearable />
          </el-col>
          <el-col :span="6">
            <el-select v-model="searchQuery.status" placeholder="状态" clearable style="width: 100%">
              <el-option label="可用" :value="1" />
              <el-option label="禁用" :value="0" />
            </el-select>
          </el-col>
        </el-row>

        <div class="action-btns" style="margin-top: 10px;">
          <el-button type="primary" class="blue-btn" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="primary" class="blue-btn create-btn" @click="dialogRef?.open()">创建库位</el-button>
        </div>
      </div>

      <el-table :data="tableData" v-loading="loading" style="width: 100%" height="calc(100vh - 280px)">
        <el-table-column prop="binCode" label="库位编码" min-width="150" />
        <el-table-column prop="warehouseName" label="仓库" min-width="150" />
        <el-table-column prop="zoneName" label="库区" />
        <el-table-column prop="rackName" label="货架" />
        <el-table-column prop="capacity" label="容量/承重" />

        <el-table-column prop="usageStatus" label="使用状态">
           <template #default="scope">
              <el-tag v-if="scope.row.usageStatus === 0" type="success">空闲</el-tag>
              <el-tag v-else-if="scope.row.usageStatus === 1" type="warning">部分</el-tag>
              <el-tag v-else-if="scope.row.usageStatus === 2" type="danger">满载</el-tag>
           </template>
        </el-table-column>

        <el-table-column prop="status" label="物理状态">
          <template #default="scope">
             <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                 {{ scope.row.status === 1 ? '可用' : '禁用' }}
             </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="dialogRef?.edit(scope.row)">编辑</el-button>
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

      <LocationDialog ref="dialogRef" @save="onSave" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import LocationDialog from './LocationDialog.vue'
import { getBinPage, deleteBin, saveBin } from '@/api/bin'

const dialogRef = ref<any>(null)
const searchQuery = reactive({ binCode: '', status: '' as any })

const tableData = ref<any[]>([])
const loading = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

// 搜索功能实现
const handleSearch = async () => {
  loading.value = true
  try {
      const params = {
          page: currentPage.value,
          pageSize: pageSize.value,
          binCode: searchQuery.binCode || undefined,
          status: searchQuery.status === '' ? undefined : searchQuery.status
      }
      const res = await getBinPage(params)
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
  Object.assign(searchQuery, { binCode: '', status: '' })
  handleSearch()
}

const onSave = async (formData: any) => {
  try {
      await saveBin(formData)
      ElMessage.success('保存成功')
      handleSearch()
  } catch(e) { console.error(e) }
}

const handleDelete = (row: any) => {
    ElMessageBox.confirm(`确定删除库位 ${row.binCode}?`).then(async() => {
        try {
            await deleteBin(row.id)
            ElMessage.success('删除成功')
            handleSearch()
        } catch(e) { console.error(e) }
    })
}

const handlePageChange = (page: number) => {
    currentPage.value = page
    handleSearch()
}

onMounted(() => handleSearch())
</script>

<style scoped>
.page-wrapper { background: #fff; min-height: 100%; padding: 20px; }
.search-section { margin-bottom: 20px; border-bottom: 1px solid #f0f0f0; padding-bottom: 15px; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; color: white; }
.action-btns { display: flex; align-items: center; gap: 10px; }
.export-btn { margin-left: auto !important; }
</style>
