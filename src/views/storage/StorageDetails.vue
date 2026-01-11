<template>
  <div class="page-wrapper">
    <div class="search-section">
      <el-row :gutter="10">
        <el-col :span="4"><el-input v-model="searchQuery.productSku" placeholder="SKU" clearable /></el-col>
        <el-col :span="4"><el-input v-model="searchQuery.productName" placeholder="产品名称" clearable /></el-col>
        <el-col :span="4">
            <el-select v-model="searchQuery.warehouseId" placeholder="仓库" clearable style="width:100%">
                 <el-option v-for="w in warehouseList" :key="w.id" :label="w.warehouseName" :value="w.id" />
            </el-select>
        </el-col>
         <el-col :span="4"><el-input v-model="searchQuery.batchNo" placeholder="批次号" clearable /></el-col>
        <el-col :span="8">
          <el-button type="primary" class="blue-btn" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-col>
      </el-row>
    </div>

    <el-table :data="tableData" v-loading="loading" style="width: 100%; margin-top: 20px" border>
      <el-table-column prop="productSku" label="SKU" width="120" fixed="left" />
      <el-table-column prop="productName" label="产品名称" min-width="180" show-overflow-tooltip/>
      <el-table-column prop="warehouseName" label="仓库" width="150" />
      <el-table-column label="库位" width="180">
          <template #default="scope">
              {{ scope.row.zoneName }} / {{ scope.row.rackName }} / {{ scope.row.binCode }}
          </template>
      </el-table-column>
      <el-table-column prop="batchNo" label="批次号" width="160" />
      <el-table-column prop="quantity" label="库存总数" width="100" />
      <el-table-column prop="lockedQuantity" label="锁定数量" width="100">
           <template #default="scope">
               <span class="red-text">{{ scope.row.lockedQuantity }}</span>
           </template>
      </el-table-column>
      <el-table-column label="可用数量" width="100">
           <template #default="scope">
               <span class="green-text">{{ (scope.row.quantity || 0) - (scope.row.lockedQuantity || 0) }}</span>
           </template>
      </el-table-column>
      <el-table-column prop="unitName" label="单位" width="80" />
      <el-table-column prop="updateTime" label="更新时间" width="160" />
    </el-table>

    <div class="pagination-container">
       <el-pagination
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            v-model:page-size="pageSize"
            v-model:current-page="currentPage"
            @current-change="handlePageChange"
        />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getInventoryPage } from '@/api/inventory'
import { getWarehouseList } from '@/api/warehouse'

const searchQuery = reactive({ productSku: '', productName: '', warehouseId: '', batchNo: '' })
const pageSize = ref(10)
const currentPage = ref(1)
const total = ref(0)
const tableData = ref<any[]>([])
const loading = ref(false)
const warehouseList = ref<any[]>([])

const loadOptions = async () => {
    try {
        const res = await getWarehouseList()
        if (res?.data) warehouseList.value = res.data
    } catch(e){ console.error(e) }
}

const handleSearch = async () => {
  loading.value = true
  try {
     const params = {
          page: currentPage.value,
          pageSize: pageSize.value,
          productSku: searchQuery.productSku || undefined,
          productName: searchQuery.productName || undefined,
          warehouseId: searchQuery.warehouseId || undefined,
          batchNo: searchQuery.batchNo || undefined
      }
      const res = await getInventoryPage(params)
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
  Object.assign(searchQuery, { productSku: '', productName: '', warehouseId: '', batchNo: '' })
  handleSearch()
}

const handlePageChange = (page: number) => {
    currentPage.value = page
    handleSearch()
}

onMounted(() => {
    handleSearch()
    loadOptions()
})
</script>

<style scoped>
.page-wrapper { padding: 20px; background: #fff; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; }
.green-text { color: #67c23a; font-weight: bold; }
.red-text { color: #f56c6c; }
.pagination-container { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>
