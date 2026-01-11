<script setup lang="ts">
import { ref, reactive, defineExpose, defineEmits, watch } from 'vue'
import { getWarehouseList } from '@/api/warehouse'
import { getZoneList } from '@/api/zone'

const visible = ref(false)
const isEdit = ref(false)
const emit = defineEmits(['save'])

const initialForm = {
  id: undefined,
  rackName: '',
  rackCode: '',
  warehouseId: '',
  zoneId: '',
  status: 1
}

const form = reactive<any>({ ...initialForm })
const warehouseList = ref<any[]>([])
const zoneList = ref<any[]>([])

// 加载仓库
const loadWarehouses = async () => {
    try {
        const res = await getWarehouseList()
        if (res && res.data) warehouseList.value = res.data
    } catch(e) { console.error(e) }
}

const handleWarehouseChange = async (val: any) => {
    form.zoneId = '' // 重置库区
    zoneList.value = []
    if (!val) return
    try {
        const res = await getZoneList(val)
        if (res && res.data) zoneList.value = res.data
    } catch(e) { console.error(e) }
}

const open = () => {
  isEdit.value = false
  visible.value = true
  Object.assign(form, initialForm)
  form.rackCode = 'RACK' + Math.floor(Math.random()*10000)
  loadWarehouses()
}

const edit = (row: any) => {
  isEdit.value = true
  visible.value = true
  Object.assign(form, JSON.parse(JSON.stringify(row)))
  loadWarehouses()
  // 触发联动加载库区
  if (form.warehouseId) {
      handleWarehouseChange(form.warehouseId)
  }
}

const handleSave = () => {
  emit('save', { ...form })
  visible.value = false
}

defineExpose({ open, edit, isEdit })
</script>

<template>
  <el-dialog v-model="visible" :title="isEdit ? '编辑货架' : '创建货架'" width="50%">
    <el-form :model="form" label-width="100px">
      <el-form-item label="仓库" required>
        <el-select v-model="form.warehouseId" style="width:100%" @change="handleWarehouseChange">
          <el-option v-for="w in warehouseList" :key="w.id" :label="w.warehouseName" :value="w.id" />
        </el-select>
      </el-form-item>
       <el-form-item label="库区" required>
        <el-select v-model="form.zoneId" style="width:100%">
          <el-option v-for="z in zoneList" :key="z.id" :label="z.zoneName" :value="z.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="货架名称" required><el-input v-model="form.rackName" /></el-form-item>
      <el-form-item label="货架编号" required><el-input v-model="form.rackCode" /></el-form-item>
      <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </el-dialog>
</template>
