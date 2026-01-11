<template>
  <el-dialog v-model="visible" :title="isEdit ? '编辑单位' : '创建单位'" width="500px">
    <el-form :model="form" label-width="80px">
      <el-form-item label="单位编码" required>
        <el-input v-model="form.unitCode" placeholder="请输入单位编码（如 PCS, KG）" />
      </el-form-item>
      <el-form-item label="单位名称" required>
        <el-input v-model="form.unitName" placeholder="请输入单位名称（如 个, 千克）" />
      </el-form-item>
      <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
         </el-radio-group>
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="form.remark" type="textarea" placeholder="备注信息" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="submit" style="background-color: #0052d9">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, defineExpose, defineEmits } from 'vue'

const visible = ref(false)
const isEdit = ref(false)
const emit = defineEmits(['save'])

const initialForm = { id: undefined, unitName: '', unitCode: '', status: 1, remark: '' }
const form = reactive({ ...initialForm })

const open = () => {
  isEdit.value = false
  visible.value = true
  Object.assign(form, initialForm)
}

const edit = (row: any) => {
  isEdit.value = true
  visible.value = true
  Object.assign(form, JSON.parse(JSON.stringify(row)))
}

const submit = () => {
  if (!form.unitName || !form.unitCode) return
  emit('save', { ...form })
  visible.value = false
}

defineExpose({ open, edit })
</script>
