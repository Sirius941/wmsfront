<template>
  <div class="page-container">
    <div class="header-actions">
      <span class="page-title">创建入库单</span>
      <el-button @click="$router.back()">返回</el-button>
    </div>

    <el-form :model="form" label-width="120px" label-position="left" class="form-wrapper">
      <div class="section-title">基本信息</div>
      <el-row :gutter="40">
        <el-col :span="12">
           <el-form-item label="仓库:" required>
            <el-select v-model="form.warehouseId" placeholder="请选择" style="width: 100%">
               <el-option v-for="w in warehouseList" :key="w.id" :label="w.warehouseName" :value="w.id" />
            </el-select>
          </el-form-item>
           <el-form-item label="供应商:">
            <el-input v-model="form.supplierName" placeholder="请输入供应商名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="备注:">
            <el-input v-model="form.remark" type="textarea" placeholder="备注" :rows="2" />
          </el-form-item>
        </el-col>
      </el-row>

      <div class="section-title">入库明细</div>
      <div class="table-actions">
        <el-button type="primary" @click="showProductModal = true">添加产品</el-button>
      </div>

      <el-table :data="form.products" border style="width: 100%; margin-top: 10px">
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="sku" label="SKU" width="150" />
        <el-table-column prop="productName" label="产品名称" min-width="200" />
        <el-table-column prop="planQuantity" label="计划数量" width="150">
          <template #default="scope">
            <el-input-number v-model="scope.row.planQuantity" :min="1" size="small" style="width:100%" />
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注">
            <template #default="scope">
                <el-input v-model="scope.row.remark" size="small" />
            </template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="scope">
            <el-button link type="danger" @click="removeProduct(scope.$index)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <div class="empty-text">暂无数据</div>
        </template>
      </el-table>

      <div class="footer-submit">
        <el-button type="primary" class="blue-btn" @click="handleSubmit" :loading="submitting">保存入库单</el-button>
      </div>
    </el-form>

    <ProductSelectModal
      v-model:visible="showProductModal"
      @selected="handleProductsSelected"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import ProductSelectModal from './ProductSelectModal.vue'
import { getWarehouseList } from '@/api/warehouse'
import { saveInbound } from '@/api/inbound'

const router = useRouter()
const showProductModal = ref(false)
const submitting = ref(false)
const warehouseList = ref<any[]>([])

const form = reactive({
  supplierName: '',
  warehouseId: undefined,
  remark: '',
  products: [] as any[]
})

const loadOptions = async () => {
    try {
        const res = await getWarehouseList()
        if(res?.data) warehouseList.value = res.data
    } catch(e){ console.error(e) }
}

const handleProductsSelected = (selectedItems: any[]) => {
  selectedItems.forEach(item => {
    // Prevent duplicates
    if (!form.products.find(p => p.productId === item.id)) {
      form.products.push({
          productId: item.id,
          sku: item.sku,
          productName: item.productName,
          planQuantity: 1,
          remark: ''
      })
    }
  })
}

const removeProduct = (index: number) => {
  form.products.splice(index, 1)
}

const handleSubmit = async () => {
  if (!form.warehouseId) {
    return ElMessage.error('请选择仓库')
  }
  if (form.products.length === 0) {
    return ElMessage.error('请添加入库产品')
  }

  submitting.value = true
  try {
      // Construct entity payload
      const payload = {
          warehouseId: form.warehouseId,
          supplierName: form.supplierName,
          remark: form.remark,
          details: form.products.map(p => ({
              productId: p.productId,
              planQuantity: p.planQuantity,
              remark: p.remark
          }))
      }

      await saveInbound(payload)
      ElMessage.success('入库单创建成功')
      router.back()
  } catch(e) {
      console.error(e)
  } finally {
      submitting.value = false
  }
}

onMounted(() => {
    loadOptions()
})
</script>

<style scoped>
.page-container { padding: 20px; background: #fff; min-height: 100vh; }
.header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid #eee; padding-bottom: 10px; }
.page-title { font-size: 18px; font-weight: bold; }
.section-title { font-weight: bold; padding-left: 10px; border-left: 4px solid #0052d9; margin: 20px 0; }
.text-display { color: #999; }
.upload-area { border: 1px dashed #d9d9d9; border-radius: 6px; padding: 10px; text-align: center; }
.footer-submit { margin-top: 30px; text-align: center; border-top: 1px solid #eee; padding-top: 20px; }
.blue-btn { background-color: #0052d9; padding: 12px 40px; }
</style>
