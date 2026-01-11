<script setup lang="ts">
import { ref, reactive, defineExpose, defineEmits } from 'vue'
import { getWarehouseList } from '@/api/warehouse'
import { getZoneList } from '@/api/zone'
import { getRackList } from '@/api/rack'

const visible = ref(false)
const isEdit = ref(false)
const emit = defineEmits(['save'])

const initialForm = {
  id: undefined,
  binCode: '',
  warehouseId: '',
  zoneId: '',
  rackId: '',
  capacity: 100,
  status: 1
}

const form = reactive<any>({ ...initialForm })
const warehouseList = ref<any[]>([])
const zoneList = ref<any[]>([])
const rackList = ref<any[]>([])

// 加载仓库
const loadWarehouses = async () => {
    try {
        const res = await getWarehouseList()
        if (res && res.data) warehouseList.value = res.data
    } catch(e) { console.error(e) }
}

const handleWarehouseChange = async (val: any) => {
    form.zoneId = ''
    form.rackId = ''
    zoneList.value = []
    rackList.value = []
    if (!val) return
    try {
        const res = await getZoneList(val)
        if (res && res.data) zoneList.value = res.data
    } catch(e) { console.error(e) }
}

const handleZoneChange = async (val: any) => {
    form.rackId = ''
    rackList.value = []
    if (!val) return
    try {
        const res = await getRackList(val)
        if (res && res.data) rackList.value = res.data
    } catch(e) { console.error(e) }
}

const open = () => {
  isEdit.value = false
  visible.value = true
  Object.assign(form, initialForm)
  loadWarehouses()
}

const edit = async (row: any) => {
  isEdit.value = true
  visible.value = true
  Object.assign(form, JSON.parse(JSON.stringify(row)))

  // 级联回显逻辑
  await loadWarehouses()
  if (form.warehouseId) {
      const resZ = await getZoneList(form.warehouseId)
      zoneList.value = resZ?.data || []
  }
  if (form.zoneId) {
      const resR = await getRackList(form.zoneId)
      rackList.value = resR?.data || []
  }
}

const submit = () => {
  emit('save', { ...form })
  visible.value = false
}

defineExpose({ open, edit, isEdit })
</script>

<template>
  <el-dialog v-model="visible" :title="isEdit ? '编辑库位' : '创建库位'" width="600px">
    <el-form :model="form" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="所在仓库" required>
            <el-select v-model="form.warehouseId" style="width: 100%" @change="handleWarehouseChange">
              <el-option v-for="w in warehouseList" :key="w.id" :label="w.warehouseName" :value="w.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="所在库区" required>
            <el-select v-model="form.zoneId" style="width: 100%" @change="handleZoneChange">
               <el-option v-for="z in zoneList" :key="z.id" :label="z.zoneName" :value="z.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="所在货架" required>
             <el-select v-model="form.rackId" style="width: 100%">
               <el-option v-for="r in rackList" :key="r.id" :label="r.rackName" :value="r.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="库位编码" required><el-input v-model="form.binCode" /></el-form-item>
        </el-col>
        <el-col :span="12">
            <el-form-item label="容量/承重"><el-input-number v-model="form.capacity" :min="0" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否可用">
            <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="submit" class="blue-btn">保存</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.blue-btn { background-color: #0052d9; border-color: #0052d9; color: white; }
</style>
