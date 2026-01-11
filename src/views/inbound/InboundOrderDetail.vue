<template>
  <div class="page-wrapper">
    <div class="header-actions">
      <span class="page-title">入库单详情</span>
      <div>
           <el-button type="primary" link>打印</el-button>
           <el-button @click="$router.back()">返回</el-button>
      </div>
    </div>

    <div class="section-title">入库单单号</div>
    <div class="info-block">
        <span class="label">入库单单号</span>
        <span class="value">{{ info.inboundNo }}</span>
    </div>

    <div class="section-title">供应商信息</div>
    <el-row :gutter="20" class="info-grid">
         <el-col :span="8"><span class="label">供应商</span> {{ info.supplierName || '-' }}</el-col>
         <el-col :span="8"><span class="label">供应商编码</span> {{ info.supplierCode || '-' }}</el-col>
         <el-col :span="8"><span class="label">联系人</span> {{ info.contactName || '-' }}</el-col>
         <el-col :span="8"><span class="label">电话</span> {{ info.contactPhone || '-' }}</el-col>
    </el-row>

    <div class="section-title">基本信息</div>
    <el-row :gutter="20" class="info-grid">
         <el-col :span="8"><span class="label red-star">*</span> <span class="label">仓库</span> {{ info.warehouseName }}</el-col>
         <el-col :span="16"><span class="label">备注</span> {{ info.remark || '-' }}</el-col>
    </el-row>

    <el-table :data="info.details" border style="width: 100%; margin-top: 20px">
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column label="产品名称(英)" min-width="150" prop="productName">
            <template #default="{row}">{{ row.productName }}</template>
        </el-table-column>
        <el-table-column label="产品名称(中)" min-width="150" prop="productNameCn">
             <template #default="{row}">{{ row.productNameCn || '-' }}</template>
        </el-table-column>
        <el-table-column prop="sku" label="Sku" width="120" />
        <el-table-column prop="planQuantity" label="计划数量" width="100" />
        <el-table-column prop="actualQuantity" label="实际数量" width="100">
             <template #default="{row}">{{ row.actualQuantity || 0 }}</template>
        </el-table-column>
        <el-table-column prop="batchNo" label="批号" width="150">
             <template #default="{row}">{{ row.batchNo || '-' }}</template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" />
    </el-table>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getInbound } from '@/api/inbound'

const route = useRoute()
const info = ref<any>({})

const loadData = async () => {
    const id = Number(route.params.id)
    if(!id) return
    try {
        const res = await getInbound(id)
        if(res?.data) {
            info.value = res.data
        }
    } catch(e) { console.error(e) }
}

onMounted(() => loadData())
</script>

<style scoped>
.page-wrapper { padding: 20px; background: #fff; min-height: 100%; }
.header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid #eee; padding-bottom: 10px; }
.page-title { font-size: 18px; font-weight: bold; }
.section-title { font-weight: bold; padding-left: 10px; border-left: 4px solid #0052d9; margin: 20px 0; }
.info-grid { font-size: 14px; line-height: 2; color: #333; }
.label { color: #666; margin-right: 10px; }
.red-star { color: red; }
.info-block { padding: 10px 0; }
</style>
