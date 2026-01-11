<template>
  <div class="warehouse-wrapper">
    <div class="search-section">
      <el-input v-model="searchQuery.warehouseCode" placeholder="仓库编号" class="full-width-input" clearable />
      <el-input v-model="searchQuery.warehouseName" placeholder="仓库名称" class="full-width-input" clearable />
      <el-select v-model="searchQuery.status" placeholder="请选择状态" class="full-width-input" clearable>
        <el-option label="已启用" :value="1" />
        <el-option label="未启用" :value="0" />
      </el-select>

      <div class="button-row">
        <el-button type="primary" class="theme-blue-btn" @click="handleSearch">查询</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </div>

      <el-button type="primary" class="theme-blue-btn create-btn" @click="dialogRef?.open()">创建仓库</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" style="width: 100%" class="list-table">
      <el-table-column prop="warehouseCode" label="仓库编号" min-width="120" />
      <el-table-column prop="warehouseName" label="仓库名称" min-width="150" />
      <el-table-column prop="principal" label="负责人" min-width="100" />
      <el-table-column prop="contactPhone" label="联系电话" min-width="120" />
      <el-table-column prop="address" label="地址" min-width="200" />
      <el-table-column prop="status" label="是否启用" width="100">
        <template #default="scope">
          <span :class="['status-box', scope.row.status === 1 ? 'status-on' : 'status-off']">
            {{ scope.row.status === 1 ? '已用' : '未用' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="dialogRef?.edit(scope.row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div style="display: flex; justify-content: flex-end; margin-top: 20px;">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="total"
            layout="prev, pager, next"
            @current-change="handlePageChange"
        />
    </div>

    <WarehouseDialog ref="dialogRef" @save="onSave" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import WarehouseDialog from './WarehouseDialog.vue'
import { getWarehousePage, saveWarehouse, deleteWarehouse, updateWarehouseStatus } from '@/api/warehouse'

const dialogRef = ref<any>(null)
const searchQuery = reactive({ warehouseCode: '', warehouseName: '', status: '' as any })

const tableData = ref<any[]>([])
const loading = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

// 功能实现：多条件查询
const handleSearch = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      warehouseCode: searchQuery.warehouseCode || undefined,
      warehouseName: searchQuery.warehouseName || undefined,
      status: searchQuery.status === '' ? undefined : searchQuery.status
    }
    const res = await getWarehousePage(params)
    if (res && res.data) {
        // 直接使用后端返回的记录，字段已匹配
        tableData.value = res.data.records
        total.value = res.data.total
    } else {
        tableData.value = []
        total.value = 0
    }
  } catch (error) {
    console.error(error)
    ElMessage.error('获取列表失败')
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  Object.assign(searchQuery, { warehouseCode: '', warehouseName: '', status: '' })
  handleSearch()
}

// 功能实现：保存新增或修改的数据
const onSave = async (formData: any) => {
  try {
      await saveWarehouse(formData)
      ElMessage.success('保存成功')
      handleSearch()
  } catch (error) {
      console.error(error)
  }
}

// 功能实现：删除
const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定要删除仓库 "${row.name}" 吗？`, '警告', {
      type: 'warning'
  }).then(async () => {
    try {
        await deleteWarehouse(row.id)
        ElMessage.success('删除成功')
        handleSearch()
    } catch (error) {
        console.error(error)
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
.warehouse-wrapper { padding: 20px; background: #fff; min-height: 100%; }
.search-section { display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; }
.full-width-input { width: 100%; max-width: 1200px; }
.button-row { display: flex; gap: 10px; margin: 5px 0; }
.theme-blue-btn { background-color: #0066ff; border-color: #0066ff; }
.create-btn { width: fit-content; }

/* 状态标签样式复现截图 */
.status-box { padding: 3px 10px; border-radius: 4px; font-size: 12px; }
.status-on { background-color: #f0f9eb; color: #67c23a; border: 1px solid #e1f3d8; }
.status-off { background-color: #f4f4f5; color: #909399; border: 1px solid #e9e9eb; }
</style>
