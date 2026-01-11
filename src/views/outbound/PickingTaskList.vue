<template>
  <div class="page-wrapper">
    <div class="search-section">
      <el-row :gutter="10" align="middle">
        <el-col :span="4"><el-input v-model="query.outboundNo" placeholder="出库单号" clearable /></el-col>
        <el-col :span="4"><el-input v-model="query.productName" placeholder="产品名称/SKU" clearable /></el-col>
        <el-col :span="4">
            <el-select v-model="query.status" placeholder="状态" clearable>
            <el-option label="待拣货" :value="0" />
            <el-option label="已完成" :value="1" />
            <el-option label="已取消" :value="2" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" class="blue-btn" @click="handleSearch">搜索</el-button>
          <el-button @click="reset">重置</el-button>
        </el-col>
        <el-col :span="8" style="text-align: right">
          <el-button type="primary" class="blue-btn" @click="goToCreatePicking">
            <el-icon style="margin-right: 5px"><Plus /></el-icon>分配任务
          </el-button>
        </el-col>
      </el-row>
    </div>

    <el-table :data="tableData" v-loading="loading" border style="width: 100%; margin-top: 20px">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="outboundNo" label="出库单" width="150" />
      <el-table-column label="产品" min-width="200" show-overflow-tooltip>
         <template #default="{row}">
             <div>{{ row.productName }}</div>
             <div style="color:#999;font-size:12px;">{{ row.productSku }}</div>
         </template>
      </el-table-column>
      <el-table-column prop="quantity" label="计划数" width="100" />
      <el-table-column prop="binCode" label="来源库位" width="150">
          <template #default="{row}">
              {{ row.binCode || '-' }}
          </template>
      </el-table-column>
      <el-table-column prop="warehouseName" label="仓库" width="150" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="warning">待拣货</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="success">已完成</el-tag>
          <el-tag v-else type="info">已取消</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="scope">
          <el-button v-if="scope.row.status === 0" link type="primary" @click="openConfirmModal(scope.row)">完成</el-button>
          <el-button v-if="scope.row.status === 0" link type="danger" @click="handleCancel(scope.row)">取消</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-container" style="margin-top:20px; text-align:right">
        <el-pagination 
            v-model:current-page="currentPage" 
            v-model:page-size="pageSize" 
            :total="total" 
            layout="total, prev, pager, next" 
            @current-change="handleSearch"
        />
    </div>

    <PickingConfirmDialog ref="confirmModalRef" @success="handleSearch" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getPickTaskPage, deletePickTask } from '@/api/pick-task'
import PickingConfirmDialog from './PickingConfirmDialog.vue'

const router = useRouter()
const confirmModalRef = ref()
const query = reactive({ outboundNo: '', productName: '', status: undefined })
const tableData = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)

const handleSearch = async () => {
    loading.value = true
    try {
        const res = await getPickTaskPage({
            page: currentPage.value,
            pageSize: pageSize.value,
            outboundNo: query.outboundNo || undefined,
            productName: query.productName || undefined,
            status: query.status
        })
        if(res?.data) {
            tableData.value = res.data.records
            total.value = res.data.total
        }
    } catch(e) { console.error(e) }
    finally { loading.value = false }
}

const reset = () => { Object.assign(query, { outboundNo: '', productName: '', status: undefined }); handleSearch(); }

const goToCreatePicking = () => {
  // 模拟从选中的出库单跳转
  ElMessage.info('请在出库单列表选择出库单进行拣货分配')
}

const openConfirmModal = (row: any) => {
    confirmModalRef.value.open(row)
}

const handleComplete = (row: any) => {
    // Legacy mapping preserved for safety, actual implementation uses dialog
    openConfirmModal(row)
}

const handleCancel = (row: any) => {
  ElMessageBox.confirm('确定取消该拣货任务吗？', '提示', { type: 'warning' }).then(async () => {
    await deletePickTask(row.id)
    ElMessage.success('任务已取消')
    handleSearch()
  })
}

onMounted(() => handleSearch())
</script>

<style scoped>
.page-wrapper { padding: 20px; background: #fff; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; color: #fff; }
</style>