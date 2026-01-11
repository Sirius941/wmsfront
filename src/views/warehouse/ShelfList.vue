<template>
  <div class="page-wrapper">
    <div class="shelf-container">
      <div class="search-section">
        <el-input v-model="searchQuery.rackName" placeholder="货架名称" class="search-input" clearable />
        <el-input v-model="searchQuery.rackCode" placeholder="货架编号" class="search-input" clearable />
        <el-select v-model="searchQuery.status" placeholder="状态" class="search-input" clearable>
            <el-option label="可用" :value="1" />
            <el-option label="不可用" :value="0" />
        </el-select>

        <div class="action-btns">
          <el-button type="primary" class="blue-btn" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </div>
        <el-button type="primary" class="blue-btn create-btn" @click="dialogRef?.open()">创建货架</el-button>
      </div>

      <el-table :data="tableData" v-loading="loading" style="width: 100%" height="calc(100vh - 280px)">
        <el-table-column prop="rackCode" label="货架编号" />
        <el-table-column prop="rackName" label="货架名称" />
        <el-table-column prop="warehouseName" label="仓库" min-width="150" />
        <el-table-column prop="zoneName" label="库区" />
        <el-table-column prop="status" label="状态">
            <template #default="scope">
                <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                    {{ scope.row.status === 1 ? '可用' : '不可用' }}
                </el-tag>
            </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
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

      <ShelfDialog ref="dialogRef" @save="onSave" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ShelfDialog from './ShelfDialog.vue'
import { getRackPage, saveRack, deleteRack } from '@/api/rack'

const dialogRef = ref<any>(null)
const searchQuery = reactive({ rackName: '', rackCode: '', status: '' as any })

const tableData = ref<any[]>([])
const loading = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

// 查询逻辑
const handleSearch = async () => {
  loading.value = true
  try {
      const params = {
          page: currentPage.value,
          pageSize: pageSize.value,
          rackName: searchQuery.rackName || undefined,
          rackCode: searchQuery.rackCode || undefined,
          status: searchQuery.status === '' ? undefined : searchQuery.status
      }
      const res = await getRackPage(params)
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
  Object.assign(searchQuery, { rackName: '', rackCode: '', status: '' })
  handleSearch()
}

const onSave = async (formData: any) => {
  try {
      await saveRack(formData)
      ElMessage.success('保存成功')
      handleSearch()
  } catch(e) { console.error(e) }
}

const handleDelete = (row: any) => {
    ElMessageBox.confirm(`确定删除货架 ${row.rackName}?`).then(async() => {
        try {
            await deleteRack(row.id)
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
.search-section { display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; }
.search-input { width: 100%; max-width: 1200px; }
.action-btns { display: flex; gap: 10px; margin: 5px 0; }
.blue-btn { background-color: #0066ff; border-color: #0066ff; color: white; }
.create-btn { width: fit-content; }
</style>
