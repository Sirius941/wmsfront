<template>
  <div class="picking-config-container">
    <div class="header-bar">
      <div class="title">
        <el-icon @click="$router.back()" class="back-icon"><ArrowLeft /></el-icon>
        <span>创建拣货任务 (出库单: {{ $route.params.orderNo }})</span>
      </div>
      <el-button type="primary" class="blue-btn" @click="handleSaveTasks">保存并下发任务</el-button>
    </div>

    <div class="main-content">
      <div class="sku-sidebar">
        <div class="sidebar-header">待拣产品明细</div>
        <div 
          v-for="(item, index) in skuList" 
          :key="item.sku" 
          :class="['sku-item', activeIndex === index ? 'active' : '']"
          @click="activeIndex = index"
        >
          <div class="sku-code">{{ item.sku }}</div>
          <div class="sku-name">{{ item.nameCn }}</div>
          <div class="sku-qty">
            待拣总数: <span class="bold">{{ item.totalQty }}</span>
            <span :class="['status-tag', item.isBalanced ? 'success' : 'error']">
              {{ item.isBalanced ? '已分配' : '未平衡' }}
            </span>
          </div>
        </div>
      </div>

      <div class="config-panel" v-if="currentSku">
        <div class="info-card">
          <h3>产品信息: {{ currentSku.nameEn }}</h3>
          <p>要求出库总数: <b>{{ currentSku.totalQty }} {{ currentSku.unit }}</b></p>
        </div>

        <div class="section-title">库位分配 (基于先进先出策略)</div>
        
        <div class="tool-bar">
          <el-button type="success" plain @click="autoAssign">自动匹配最优库位(FIFO)</el-button>
          <span class="tip">优先从入库日期最早的库位下架</span>
        </div>

        <el-table :data="currentSku.pickPlans" border style="margin-top: 15px">
          <el-table-column label="推荐库位" width="200">
            <template #default="scope">
              <el-select v-model="scope.row.location" style="width: 100%">
                <el-option v-for="l in availableStocks" :key="l.val" :label="l.label" :value="l.val" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="批号/入库日期" width="200">
            <template #default="scope">
              <el-input v-model="scope.row.batchNo" disabled />
            </template>
          </el-table-column>
          <el-table-column label="拣货数量">
            <template #default="scope">
              <el-input-number v-model="scope.row.qty" :min="1" @change="checkBalance" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="scope">
              <el-button link type="danger" @click="removeRow(scope.$index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <el-button icon="Plus" @click="addRow" style="margin-top: 10px">添加拣货行</el-button>

        <div class="footer-stats">
          <div class="stat-item">
            已分配总计: 
            <span :class="currentAllocated === currentSku.totalQty ? 'text-success' : 'text-danger'">
              {{ currentAllocated }} / {{ currentSku.totalQty }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const activeIndex = ref(0)

// 模拟数据
const skuList = ref([
  {
    sku: '010010040', nameEn: 'HOSO Shrimp', nameCn: '南美头白虾,10x4lb',
    totalQty: 100, unit: 'CS', isBalanced: false,
    pickPlans: [] as any[]
  },
  {
    sku: '048201004', nameEn: 'Frozen Scallops', nameCn: '块冻干贝,10x4.4lb',
    totalQty: 50, unit: 'CS', isBalanced: false,
    pickPlans: [] as any[]
  }
])

const availableStocks = [
  { label: 'Freezer-A1 (批次:20251001)', val: 'A1', batch: '20251001', stock: 60 },
  { label: 'Freezer-B2 (批次:20251115)', val: 'B2', batch: '20251115', stock: 80 }
]

const currentSku = computed(() => skuList.value[activeIndex.value])
const currentAllocated = computed(() => {
  return currentSku.value.pickPlans.reduce((sum, p) => sum + (p.qty || 0), 0)
})

const checkBalance = () => {
  currentSku.value.isBalanced = (currentAllocated.value === currentSku.value.totalQty)
}

const autoAssign = () => {
  // 模拟 FIFO 逻辑
  currentSku.value.pickPlans = [
    { location: 'A1', batchNo: '20251001', qty: 60 },
    { location: 'B2', batchNo: '20251115', qty: 40 }
  ]
  checkBalance()
}

const addRow = () => {
  currentSku.value.pickPlans.push({ location: '', batchNo: '', qty: 0 })
  checkBalance()
}

const removeRow = (idx: number) => {
  currentSku.value.pickPlans.splice(idx, 1)
  checkBalance()
}

const handleSaveTasks = () => {
  if (skuList.value.some(s => !s.isBalanced)) {
    return ElMessage.error('存在未平衡的产品分配，无法保存！')
  }
  ElMessage.success('拣货任务创建成功，出库单状态更新为：出库中')
  router.push('/outbound/picking')
}
</script>

<style scoped>
.picking-config-container { height: 100vh; display: flex; flex-direction: column; background: #f5f7fa; }
.header-bar { background: #fff; padding: 15px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #dcdfe6; }
.header-bar .title { font-size: 18px; font-weight: bold; display: flex; align-items: center; }
.back-icon { margin-right: 15px; cursor: pointer; color: #909399; }

.main-content { flex: 1; display: flex; overflow: hidden; padding: 15px; gap: 15px; }
.sku-sidebar { width: 300px; background: #fff; border-radius: 4px; border-right: 1px solid #dcdfe6; }
.sidebar-header { padding: 15px; font-weight: bold; border-bottom: 1px solid #eee; }
.sku-item { padding: 15px; border-bottom: 1px solid #f9f9f9; cursor: pointer; }
.sku-item.active { background: #eef5fe; border-left: 4px solid #0052d9; }
.sku-code { color: #0052d9; font-weight: bold; }
.sku-qty { font-size: 12px; margin-top: 5px; display: flex; justify-content: space-between; }

.config-panel { flex: 1; background: #fff; border-radius: 4px; padding: 20px; overflow-y: auto; }
.section-title { font-weight: bold; margin: 20px 0 10px; border-left: 4px solid #0052d9; padding-left: 10px; }
.footer-stats { margin-top: 30px; padding: 20px; border-top: 1px solid #eee; text-align: right; }
.text-success { color: #67c23a; font-weight: bold; }
.text-danger { color: #f56c6c; font-weight: bold; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; color: #fff; }
</style>