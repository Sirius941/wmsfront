<template>
  <el-dialog v-model="visible" :title="isEdit ? '编辑仓库' : '创建仓库'" width="85%" top="5vh">
    <el-form :model="form" label-width="140px" label-position="right">
      <div class="form-section">
        <h3 class="section-title">基本信息</h3>
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item label="仓库编号" required><el-input v-model="form.warehouseCode" placeholder="自动生成或手动输入" /></el-form-item>
            <el-form-item label="仓库名称" required><el-input v-model="form.warehouseName" /></el-form-item>
            <el-form-item label="负责人"><el-input v-model="form.principal" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话"><el-input v-model="form.contactPhone" /></el-form-item>
            <el-form-item label="备注"><el-input v-model="form.remark" /></el-form-item>
            <el-form-item label="是否可用">
              <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
            </el-form-item>
          </el-col>
        </el-row>
      </div>

      <div class="form-section address-bg">
        <h3 class="section-title">地址</h3>
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item label="Address Line 1" required><el-input v-model="form.address1" /></el-form-item>
            <el-form-item label="City" required><el-input v-model="form.city" /></el-form-item>
            <el-form-item label="Zip/Postal Code" required><el-input v-model="form.zipCode" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Address Line 2"><el-input v-model="form.address2" /></el-form-item>
            <el-form-item label="State/Province" required>
              <el-select v-model="form.state" style="width: 100%">
                <el-option label="New Jersey (NJ)" value="NJ" />
                <el-option label="Pennsylvania (PA)" value="PA" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </el-form>
    <template #footer>
      <div style="text-align: left; padding-left: 20px;">
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'

const visible = ref(false)
const isEdit = ref(false)
const emit = defineEmits(['save'])

// 初始状态定义
const initialForm = {
  id: undefined,
  warehouseName: '',
  warehouseCode: '',
  principal: '',
  contactPhone: '',
  remark: '',
  status: 1, // 默认为1-启用
  // 地址分段字段（前端UI使用）
  address1: '',
  address2: '',
  city: '',
  state: '',
  zipCode: ''
}

const form = reactive<any>({ ...initialForm })

// 核心修正：打开创建窗口时重置所有字段
const open = () => {
  isEdit.value = false
  visible.value = true
  Object.assign(form, initialForm) // 彻底清空残留数据
  // 自动生成一个默认编号演示用，实际可由用户填
  form.warehouseCode = 'WH' + Math.floor(Math.random() * 1000000)
}

const edit = (row: any) => {
  isEdit.value = true
  visible.value = true
  const rowData = JSON.parse(JSON.stringify(row))

  // 处理后端数据到前端表单的映射
  // 1. 地址回显：如果后端只有 address 字符串，尝试简单拆分或全部放入 address1
  if (rowData.address) {
      // 这里简单全部放入 address1，用户可重新编辑
      rowData.address1 = rowData.address
      rowData.address2 = ''
      rowData.city = ''
      rowData.state = ''
      rowData.zipCode = ''
  }

  Object.assign(form, rowData)
}

const handleSave = () => {
  // 拼接地址
  const fullAddress = [form.address1, form.address2, form.city, form.state, form.zipCode]
    .filter(Boolean).join(', ')

  const submitData = {
      id: form.id,
      warehouseName: form.warehouseName,
      warehouseCode: form.warehouseCode,
      principal: form.principal,
      contactPhone: form.contactPhone,
      remark: form.remark,
      status: form.status,
      address: fullAddress
  }
  emit('save', submitData)
  visible.value = false
}

defineExpose({ open, edit, isEdit })
</script>

<style scoped>
.form-section { padding: 15px 25px; }
.address-bg { background-color: #f8f9fb; border-radius: 4px; margin-top: 10px; }
.section-title { font-size: 14px; border-left: 3px solid #409eff; padding-left: 10px; margin-bottom: 20px; color: #333; }
</style>
