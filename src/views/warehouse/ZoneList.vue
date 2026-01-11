<template>
  <div class="zone-container">
    <div class="search-section">
      <el-input v-model="searchQuery.zoneName" placeholder="库区名称" class="search-item-full" clearable />
      <!-- 这里简化处理，理论上应该也是下拉选择仓库ID，暂用输入框或后续优化 -->
      <!-- 如果要用下拉需要加载仓库数据，这里先留基本结构 -->

      <el-select v-model="searchQuery.status" placeholder="是否可用" class="search-item-full" clearable>
        <el-option label="可用" :value="1" />
        <el-option label="不可用" :value="0" />
      </el-select>

      <div class="action-btns">
        <el-button type="primary" class="blue-btn" @click="handleSearch">查询</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </div>
      <el-button type="primary" class="blue-btn create-btn" @click="dialogRef?.open()">创建库区</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" style="width: 100%">
      <el-table-column prop="zoneCode" label="库区编号" width="120" />
      <el-table-column prop="zoneName" label="库区名称" />
      <el-table-column prop="warehouseName" label="所属仓库" />
      <el-table-column prop="zoneType" label="区域类型" />
      <el-table-column prop="status" label="是否可用" width="100">
        <template #default="scope">
          <span :class="['status-tag', scope.row.status === 1 ? 'active' : 'inactive']">
            {{ scope.row.status === 1 ? '可用' : '不可用' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" align="right">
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

    <ZoneDialog ref="dialogRef" @save="onSave" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import ZoneDialog from './ZoneDialog.vue'
import { getZonePage, saveZone, deleteZone } from '@/api/zone'

const dialogRef = ref<any>(null)
const searchQuery = reactive({ zoneName: '', status: '' as any })

const tableData = ref<any[]>([])
const loading = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

// 库区多条件查询
const handleSearch = async () => {
  loading.value = true
  try {
     const params = {
         page: currentPage.value,
         pageSize: pageSize.value,
         zoneName: searchQuery.zoneName || undefined,
         status: searchQuery.status === '' ? undefined : searchQuery.status
     }
     const res = await getZonePage(params)
     if (res && res.data) {
         tableData.value = res.data.records
         total.value = res.data.total
     } else {
         tableData.value = []
         total.value = 0
     }
  } catch (e) {
      console.error(e)
      ElMessage.error('加载失败')
  } finally {
      loading.value = false
  }
}

const resetSearch = () => {
  Object.assign(searchQuery, { zoneName: '', status: '' })
  handleSearch()
}

const onSave = async (data: any) => {
  try {
      await saveZone(data)
      ElMessage.success('保存成功')
      handleSearch()
  } catch(e) {
      console.error(e)
  }
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定删除库区 ${row.zoneName}？`).then(async () => {
    try {
        await deleteZone(row.id)
        ElMessage.success('删除成功')
        handleSearch()
    } catch(e) {
        console.error(e)
    }
  })
}

const handlePageChange = (page: number) => {
    currentPage.value = page
    handleSearch()
}

onMounted(() => handleSearch())
</script>

<style scoped>
.zone-container { padding: 10px 20px; }
.search-section { display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; }
.search-item-full { width: 100%; max-width: 1200px; }
.action-btns { display: flex; gap: 10px; margin: 5px 0; }
.blue-btn { background-color: #0066ff; border-color: #0066ff; color: white; }
.create-btn { width: fit-content; }
.status-tag { padding: 2px 8px; border-radius: 4px; font-size: 12px; }
.status-tag.active { background-color: #f0f9eb; color: #67c23a; border: 1px solid #e1f3d8; }
.status-tag.inactive { background-color: #fef0f0; color: #f56c6c; border: 1px solid #fde2e2; }
</style>
