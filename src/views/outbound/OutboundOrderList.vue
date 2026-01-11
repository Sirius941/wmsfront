<template>
  <div class="page-wrapper">
    <!-- 统计卡片保持不变或后续对接真实数据 -->
    <div class="status-cards">
      <el-row :gutter="20">
        <el-col :span="6" v-for="item in statusStats" :key="item.label">
          <div class="stat-card">
            <div class="stat-val">{{ item.value }}</div>
            <div class="stat-label">{{ item.label }}</div>
          </div>
        </el-col>
      </el-row>
    </div>

    <div class="search-section">
      <el-row :gutter="10">
        <el-col :span="4"><el-input v-model="query.outboundNo" placeholder="出库单号" clearable /></el-col>
        <el-col :span="4"><el-input v-model="query.customerName" placeholder="客户" clearable /></el-col>
        <el-col :span="4">
          <el-select v-model="query.status" placeholder="订单状态" clearable>
            <el-option label="待拣货" :value="0" />
            <el-option label="已发货" :value="1" />
            <el-option label="已取消" :value="2" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" class="blue-btn" @click="handleSearch">搜索</el-button>
          <el-button @click="reset">重置</el-button>
        </el-col>
        <el-col :span="8" style="text-align: right">
          <el-button type="primary" class="blue-btn" @click="handleCreate">创建出库单</el-button>
        </el-col>
      </el-row>
    </div>

    <el-table :data="tableData" v-loading="loading" border style="width: 100%; margin-top: 20px">
      <el-table-column prop="outboundNo" label="出库单号" min-width="150" />
      <el-table-column prop="customerName" label="客户" min-width="150" />
      <el-table-column prop="warehouseName" label="出库仓库" min-width="180" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="warning">待拣货</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="success">已发货</el-tag>
          <el-tag v-else type="info">已取消</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建日期" width="160" />
      <el-table-column prop="remark" label="备注" show-overflow-tooltip />
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="handleEdit(scope.row)" v-if="scope.row.status === 0">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row)" v-if="scope.row.status !== 1">删除</el-button>
          <el-button link type="primary" @click="handleAssign(scope.row)" v-if="scope.row.status === 0">前往拣货</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-container">
      <el-pagination 
        layout="total, sizes, prev, pager, next, jumper" 
        :total="total" 
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        @current-change="handleSearch"
        @size-change="handleSearch"
      />
    </div>

    <OutboundOrderDialog ref="dialogRef" @save="handleSearch" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import OutboundOrderDialog from './OutboundOrderDialog.vue'
import { getOutboundPage, deleteOutbound } from '@/api/outbound'

const router = useRouter()
const dialogRef = ref()
const query = reactive({ outboundNo: '', customerName: '', status: undefined })
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const tableData = ref([])

const statusStats = [
  { label: '待拣货', value: 0 }, // 暂未对接统计接口
  { label: '已发货', value: 0 },
]

const handleSearch = async () => {
    loading.value = true
    try {
        const res = await getOutboundPage({
            page: currentPage.value,
            pageSize: pageSize.value,
            outboundNo: query.outboundNo || undefined,
            customerName: query.customerName || undefined,
            status: query.status
        })
        if(res?.data) {
            tableData.value = res.data.records
            total.value = res.data.total
        }
    } catch(e) { console.error(e) }
    finally { loading.value = false }
}

const reset = () => { 
    Object.assign(query, { outboundNo: '', customerName: '', status: undefined }) 
    handleSearch()
}

const handleCreate = () => dialogRef.value.open()
const handleEdit = (row: any) => dialogRef.value.edit(row)

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确定删除该出库单吗？', '提示', { type: 'warning' }).then(async () => {
    await deleteOutbound(row.id)
    ElMessage.success('删除成功')
    handleSearch()
  })
}

const handleAssign = (row: any) => {
    // 跳转到拣货配置或任务页面
    // router.push(`/outbound/picking/${row.outboundNo}`)
    ElMessage.info('功能开发中：跳转到拣货任务')
}

onMounted(() => handleSearch())
</script>

<style scoped>
.page-wrapper { padding: 20px; background: #f5f7fa; }
.status-cards { margin-bottom: 20px; }
.stat-card { background: #fff; padding: 20px; border-radius: 4px; text-align: center; border-bottom: 3px solid #0052d9; }
.stat-val { font-size: 24px; font-weight: bold; color: #0052d9; }
.stat-label { font-size: 14px; color: #666; margin-top: 5px; }
.search-section { background: #fff; padding: 20px; border-radius: 4px; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; }
.pagination-container { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>