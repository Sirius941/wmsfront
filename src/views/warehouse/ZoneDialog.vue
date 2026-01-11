<template>
  <el-dialog v-model="visible" :title="isEdit ? '编辑库区' : '创建库区'" width="85%">
    <el-form :model="form" label-width="120px">
      <div class="form-section">
        <h3 class="section-title">基本信息</h3>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="仓库" required>
              <el-select v-model="form.warehouseId" style="width:100%" placeholder="请选择">
                 <el-option
                    v-for="item in warehouseOptions"
                    :key="item.id"
                    :label="item.warehouseName"
                    :value="item.id"
                 />
              </el-select>
            </el-form-item>
            <el-form-item label="库区名称" required><el-input v-model="form.zoneName" /></el-form-item>
            <el-form-item label="库区编号" required><el-input v-model="form.zoneCode" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="区域类型">
                <el-input v-model="form.zoneType" placeholder="例如：冷藏区" />
            </el-form-item>
            <el-form-item label="是否可用">
                <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </el-form>
    <template #footer>
      <div style="text-align: left; padding-left: 20px;">
        <el-button type="primary" @click="submit">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, defineExpose, defineEmits } from 'vue'

const visible = ref(false)
const isEdit = ref(false)
const emit = defineEmits(['save'])

// 库区初始状态
const initialZoneForm = {
  id: undefined,
  warehouseId: '', // 关联仓库ID
  zoneName: '',
  zoneCode: '',
  zoneType: '', // 区域类型
  status: 1, // 1-可用
}

const form = reactive<any>({ ...initialZoneForm })
// 仓库下拉列表数据
const warehouseOptions = ref<any[]>([])

// 获取仓库列表供下拉选择
import { getWarehouseList } from '@/api/warehouse'
const loadWarehouses = async () => {
    try {
        const res = await getWarehouseList()
        // 假设list接口返回的是数组，如果结构不同请参考warehouse.ts
        if(res && res.data) {
             warehouseOptions.value = res.data
        }
    } catch(e) { console.error(e) }
}

const open = () => {
  isEdit.value = false
  visible.value = true
  // 核心修正：清空表单残留
  Object.assign(form, initialZoneForm)
  // 自动生成个编号演示
  form.zoneCode = 'ZN' + Math.floor(Math.random()*100000)
  loadWarehouses()
}

const edit = (row: any) => {
  isEdit.value = true
  visible.value = true
  // 数据回显
  const rowData = JSON.parse(JSON.stringify(row))
  Object.assign(form, rowData)
  loadWarehouses()
}

const submit = () => {
  emit('save', { ...form })
  visible.value = false
}

defineExpose({ open, edit, isEdit })
</script>

<style scoped>
.form-section { padding: 15px 25px; }
.section-title { font-size: 14px; border-left: 3px solid #409eff; padding-left: 10px; margin-bottom: 25px; color: #333; }
</style>
