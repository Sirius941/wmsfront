<template>
  <div class="dashboard-container">
    <el-row :gutter="20" class="top-cards">
      <el-col :span="6">
        <el-card shadow="hover" class="dashboard-card stat-card">
          <div class="card-icon blue"><el-icon><Box /></el-icon></div>
          <div class="card-content">
            <div class="card-value">{{ stats.productCount }}</div>
            <div class="card-label">总产品 SKU</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="dashboard-card stat-card">
          <div class="card-icon green"><el-icon><DocumentChecked /></el-icon></div>
          <div class="card-content">
            <div class="card-value">{{ stats.pendingReceivingTasks }}</div>
            <div class="card-label">待收货任务</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="dashboard-card stat-card">
          <div class="card-icon orange"><el-icon><ShoppingCart /></el-icon></div>
          <div class="card-content">
            <div class="card-value">{{ stats.pendingPickingTasks }}</div>
            <div class="card-label">待拣货任务</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="dashboard-card stat-card">
          <div class="card-icon red"><el-icon><Van /></el-icon></div>
          <div class="card-content">
            <div class="card-value">{{ stats.onHoldItems }}</div>
            <div class="card-label">待出库商品</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card shadow="hover" class="dashboard-card">
          <template #header>
            <div class="card-header">近7日出入库趋势</div>
          </template>
          <div ref="inOutChart" class="chart-instance"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover" class="dashboard-card">
          <template #header>
            <div class="card-header">仓库库存分布</div>
          </template>
          <div ref="warehouseStockChart" class="chart-instance"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="bottom-row">
      <el-col :span="12">
        <el-card shadow="hover" class="dashboard-card">
          <template #header>
            <div class="card-header">最新系统通知</div>
          </template>
          <ul class="notification-list">
            <li v-for="(item, index) in notifications" :key="index">
              <el-icon><Bell /></el-icon> {{ item }}
            </li>
            <li v-if="notifications.length === 0">暂无通知</li>
          </ul>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover" class="dashboard-card">
          <template #header>
            <div class="card-header">常用快捷入口</div>
          </template>
          <div class="quick-links">
            <el-button type="primary" plain @click="$router.push('/inbound-order/create')">创建入库单</el-button>
            <el-button type="success" plain @click="$router.push('/outbound-order')">创建出库单</el-button>
            <el-button type="warning" plain @click="$router.push('/receive-task')">处理收货任务</el-button>
            <el-button type="danger" plain @click="$router.push('/picking-task')">处理拣货任务</el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'
import { Box, DocumentChecked, ShoppingCart, Van, Bell } from '@element-plus/icons-vue'
import { getHomeStats } from '@/api/home' // 假设后端一个接口返回所有信息，如果需要分离再做

const stats = ref({
  productCount: 0,
  pendingReceivingTasks: 0,
  pendingPickingTasks: 0,
  onHoldItems: 0 // 待出库商品总数
})

const notifications = ref<string[]>([
   // 后续可从API获取，这里先保留一些示例或置空
   '[紧急] 010010040产品库存预警！',
   '入库单 RUKU20251225001 已完成',
   '出库单 CK20251224005 拣货中'
])

const inOutChart = ref(null)
const warehouseStockChart = ref(null)

onMounted(async () => {
  await loadData()
})

const loadData = async () => {
    try {
        const res = await getHomeStats()
        if (res.data) {
             // 假设后端返回结构如下，如果后端不同需要调整
             if(res.data.stats) stats.value = res.data.stats

             initInOutChart(res.data.trend || {})
             initWarehouseStockChart(res.data.distribution || [])
        }
    } catch (e) {
        console.error(e)
        // 报错或无数据时加载空图表或默认图表
        initInOutChart({})
        initWarehouseStockChart([])
    }
}

const initInOutChart = (data: any) => {
  const chart = echarts.init(inOutChart.value)
  // 如果没有数据，使用默认占位数据防止报错
  const dates = data.dates || ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const inboundData = data.inbound || [0, 0, 0, 0, 0, 0, 0]
  const outboundData = data.outbound || [0, 0, 0, 0, 0, 0, 0]

  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['入库量', '出库量'] },
    xAxis: {
      type: 'category',
      data: dates
    },
    yAxis: { type: 'value' },
    series: [
      { name: '入库量', type: 'line', smooth: true, data: inboundData, itemStyle: { color: '#409EFF' } },
      { name: '出库量', type: 'line', smooth: true, data: outboundData, itemStyle: { color: '#F56C6C' } }
    ]
  }
  chart.setOption(option)
}

const initWarehouseStockChart = (data: any[]) => {
  const chart = echarts.init(warehouseStockChart.value)
  const option = {
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [
      {
        name: '库存分布',
        type: 'pie',
        radius: '60%',
        data: data.length ? data : [{ value: 0, name: '暂无数据' }],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        itemStyle: {
          borderRadius: 8, // 圆角
          borderColor: '#fff', // 边框
          borderWidth: 2
        }
      }
    ]
  }
  chart.setOption(option)
}
</script>

<style scoped>
.dashboard-container { padding: 20px; background-color: #f0f2f5; min-height: calc(100vh - 60px); }

/* 顶部卡片 */
.top-cards { margin-bottom: 20px; }
.dashboard-card { border-radius: 8px; overflow: hidden; }
.stat-card {
  display: flex; align-items: center; padding: 20px; background: #fff;
  transition: all 0.3s ease;
}
.stat-card:hover { transform: translateY(-5px); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); }
.card-icon {
  width: 60px; height: 60px; border-radius: 50%; display: flex;
  align-items: center; justify-content: center; font-size: 28px;
  color: #fff; margin-right: 20px;
}
.card-icon.blue { background: #409EFF; }
.card-icon.green { background: #67C23A; }
.card-icon.orange { background: #E6A23C; }
.card-icon.red { background: #F56C6C; }
.card-content { flex: 1; }
.card-value { font-size: 28px; font-weight: bold; color: #303133; }
.card-label { font-size: 14px; color: #909399; margin-top: 5px; }

/* 图表区域 */
.chart-row { margin-bottom: 20px; }
.chart-instance { height: 300px; width: 100%; }
.card-header { font-size: 16px; font-weight: bold; color: #303133; }

/* 底部区域 */
.bottom-row { margin-bottom: 20px; }
.notification-list { list-style: none; padding: 0; margin: 0; }
.notification-list li {
  padding: 10px 0; border-bottom: 1px dashed #eee; display: flex; align-items: center;
  font-size: 14px; color: #606266;
}
.notification-list li .el-icon { margin-right: 8px; color: #909399; }
.notification-list li:last-child { border-bottom: none; }

.quick-links { display: flex; flex-wrap: wrap; gap: 15px; padding-top: 10px; }
.quick-links .el-button { min-width: 120px; }
</style>
