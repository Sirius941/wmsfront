<template>
  <div class="page-wrapper">
    <div class="search-section">
      <el-row :gutter="10" align="middle">
        <el-col :span="6">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="-"
            start-placeholder="请选择日期"
            end-placeholder="请选择日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            clearable
          />
        </el-col>
        <el-col :span="4">
          <el-select v-model="query.warehouseId" placeholder="仓库" clearable>
            <el-option v-for="w in warehouseList" :key="w.id" :label="w.warehouseName" :value="w.id" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-input v-model="query.supplierName" placeholder="供应商" clearable />
        </el-col>

        <el-col :span="4">
          <el-button type="primary" class="blue-btn" @click="handleSearch">搜索</el-button>
          <el-button @click="reset">重置</el-button>
        </el-col>
      </el-row>

      <el-row :gutter="10" align="middle" style="margin-top: 10px">
        <el-col :span="4">
          <el-select v-model="query.status" placeholder="入库状态" clearable style="width: 100%">
            <el-option label="待收货" :value="0" />
            <el-option label="部分收货" :value="1" />
            <el-option label="已完成" :value="2" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-input v-model="query.inboundNo" placeholder="入库单号" clearable />
        </el-col>
        <el-col :span="4">
             <el-checkbox v-model="query.showOnlyToday" label="仅显示当天及之前的收货任务" />
        </el-col>
         <el-col :span="12" style="text-align: right">
          <el-button>批量打印</el-button>
          <el-button type="primary" class="blue-btn" @click="$router.push('/inbound-order/create')">创建入库单</el-button>
        </el-col>
      </el-row>
    </div>

    <el-table :data="tableData" v-loading="loading" border style="width: 100%; margin-top: 20px">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="inboundNo" label="入库单号" min-width="180" />
      <el-table-column prop="status" label="入库状态" width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="primary">待收货</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="warning">部分收货</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="success">已完成</el-tag>
          <el-tag v-else type="info">未知</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="warehouseName" label="仓库" min-width="150" />
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="$router.push(`/inbound-order/detail/${scope.row.id}`)">详情</el-button>
          <el-button
            link
            type="primary"
            @click="$router.push(`/inbound/receiving-config/${scope.row.inboundNo}`)"
            style="color: #F56C6C;"
          >
             托盘收货(0/1)
          </el-button>
          <el-button link type="primary">打印</el-button>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getInboundPage } from '@/api/inbound'
import { getWarehouseList } from '@/api/warehouse'

const query = reactive({
  warehouseId: undefined,
  supplierName: '',
  status: undefined,
  inboundNo: '',
  showOnlyToday: false
})
const dateRange = ref([])
const warehouseList = ref<any[]>([])
const tableData = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)

const loadWarehouses = async () => {
  try {
    const res = await getWarehouseList()
    if (res?.data) warehouseList.value = res.data
  } catch (e) {
    console.error(e)
  }
}

const handleSearch = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      warehouseId: query.warehouseId,
      supplierName: query.supplierName || undefined,
      status: query.status,
      inboundNo: query.inboundNo || undefined,
      startDate: dateRange.value?.[0],
      endDate: dateRange.value?.[1]
    }
    const res = await getInboundPage(params)
    if (res?.data) {
      tableData.value = res.data.records
      total.value = res.data.total
    }
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const reset = () => {
  Object.assign(query, {
    warehouseId: undefined,
    supplierName: '',
    status: undefined,
    inboundNo: '',
    showOnlyToday: false
  })
  dateRange.value = []
  handleSearch()
}

onMounted(() => {
  loadWarehouses()
  handleSearch()
})
</script>

<style scoped>
.page-wrapper { padding: 20px; background: #fff; min-height: 100%; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; color: white; }
.blue-btn:hover { background-color: #003eb3; }
</style>
