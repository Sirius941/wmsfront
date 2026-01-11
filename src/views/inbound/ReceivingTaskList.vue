<template>
  <div class="page-wrapper">
    <div class="search-section">
      <el-row :gutter="10" align="middle">
        <el-col :span="4"><el-select v-model="query.warehouseId" placeholder="仓库" clearable><el-option label="默认仓库" value="1" /></el-select></el-col>
        <el-col :span="6"><el-input v-model="query.inboundNo" placeholder="入库单号" clearable /></el-col>
        <el-col :span="6"><el-input v-model="query.productName" placeholder="产品名称/SKU" clearable /></el-col>
        <el-col :span="4">
          <el-button type="primary" class="blue-btn" @click="handleSearch">搜索</el-button>
          <el-button @click="reset">重置</el-button>
        </el-col>
      </el-row>
    </div>

    <el-table :data="tableData" v-loading="loading" border style="width: 100%; margin-top: 20px">
      <el-table-column prop="id" label="ID" width="120" />
      <el-table-column prop="inboundNo" label="入库单号" width="180" />
      <el-table-column prop="warehouseName" label="仓库" width="150" />
      <el-table-column label="产品" min-width="200">
         <template #default="{row}">
             <div>{{ row.productName }}</div>
             <div style="color:#666;font-size:12px;">{{ row.productSku }}</div>
         </template>
      </el-table-column>
      <el-table-column prop="method" label="收货方式" width="100">
          <template #default>
              <el-tag type="primary" effect="plain" class="rounded-tag">正常</el-tag>
          </template>
      </el-table-column>
      <el-table-column label="实际数量" width="120">
          <template #default="{row}">
              {{ row.quantity }} ({{ row.unit }})
          </template>
      </el-table-column>
      <el-table-column label="计划数量" width="120">
           <template #default="{row}">
              {{ row.quantity }} ({{ row.unit }})
          </template>
      </el-table-column>
      <el-table-column label="总重量" width="120">
           <template #default="{row}">
               {{ (row.quantity * (row.weight || 1)).toFixed(2) }} (lb)
           </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
          <template #default="{row}">
              <el-tag v-if="row.status === 0">待收货</el-tag>
              <el-tag v-else-if="row.status === 1" type="success">已完成</el-tag>
              <el-tag v-else-if="row.status === 2" type="info">已作废</el-tag>
          </template>
      </el-table-column>
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openDetail(scope.row)" style="margin-right:5px">详情</el-button>
          <template v-if="scope.row.status === 0">
             <el-button link type="primary" @click="openConfirmModal(scope.row)">完成</el-button>
             <el-button link type="danger" @click="handleCancel(scope.row)">撤销</el-button>
          </template>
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

    <ReceivingConfirmModal ref="confirmModalRef" @success="handleSearch" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Plus } from '@element-plus/icons-vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import ReceivingConfirmModal from './ReceivingConfirmModal.vue'
import { getReceiveTaskPage, deleteReceiveTask, cancelReceiveTask } from '@/api/receive-task'

const router = useRouter()
const confirmModalRef = ref()
const query = reactive({ inboundNo: '', productName: '', warehouseId: undefined })
const tableData = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)

const handleSearch = async () => {
    loading.value = true
    try {
        const res = await getReceiveTaskPage({
            page: currentPage.value,
            pageSize: pageSize.value,
            inboundNo: query.inboundNo || undefined,
            productName: query.productName || undefined,
            warehouseId: query.warehouseId
        })
        if(res?.data) {
            tableData.value = res.data.records
            total.value = res.data.total
        }
    } catch(e) { console.error(e) }
    finally { loading.value = false }
}

const reset = () => {
    Object.assign(query, { inboundNo: '', productName: '', warehouseId: undefined })
    handleSearch()
}

const goToCreateTask = () => {
  ElMessage.info('请在入库单列表选择入库单进行收货')
}

const openConfirmModal = (row: any) => confirmModalRef.value.open(row)

const openDetail = (row: any) => {
    // Placeholder for detail logic
    ElMessage.info(`查看任务 ${row.id} 详情`)
}

const handleCancel = (row: any) => {
  ElMessageBox.confirm(`撤销后该任务将作废，是否继续？`, '警告', { type: 'warning' }).then(async () => {
    // API Call to cancel
    await cancelReceiveTask(row.id)
    ElMessage.success('任务已撤销')
    handleSearch()
  })
}

onMounted(() => handleSearch())
</script>

<style scoped>
.page-wrapper { padding: 20px; background: #fff; min-height: 100%; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; color: white; }
.blue-btn:hover { background-color: #003eb3; }
.rounded-tag { border-radius: 12px; padding: 0 10px; }
</style>
