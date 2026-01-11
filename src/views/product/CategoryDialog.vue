<template>
  <el-dialog v-model="visible" :title="isEdit ? '编辑分类' : '创建分类'" width="500px" destroy-on-close>
    <el-form :model="form" label-width="100px">

      <el-form-item label="分类名称" required>
        <el-input v-model="form.categoryName" placeholder="请输入分类名称" clearable />
      </el-form-item>

      <el-form-item label="分类编号" required>
        <el-input v-model="form.categoryCode" placeholder="请输入分类编号" clearable />
      </el-form-item>

      <el-form-item label="状态" required>
         <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
         </el-radio-group>
      </el-form-item>

      <el-form-item label="备注">
        <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="备注内容" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">返回</el-button>
      <el-button type="primary" @click="submit" class="save-btn">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, defineExpose, defineEmits } from 'vue'

const visible = ref(false)
const isEdit = ref(false)
const emit = defineEmits(['save'])

const initialForm = {
  id: undefined,
  categoryName: '',
  categoryCode: '',
  status: 1,
  remark: ''
}

const form = reactive({ ...initialForm })

// 打开创建弹窗
const open = () => {
  isEdit.value = false
  visible.value = true
  Object.assign(form, initialForm)
}

// 打开编辑弹窗
const edit = (row: any) => {
  isEdit.value = true
  visible.value = true
  Object.assign(form, JSON.parse(JSON.stringify(row)))
}

const submit = () => {
  if (!form.categoryName || !form.categoryCode) return
  emit('save', { ...form })
  visible.value = false
}

defineExpose({ open, edit })
</script>

<style scoped>
.form-section-title {
  font-weight: bold;
  margin-bottom: 20px;
  padding-left: 10px;
  border-left: 4px solid #0052d9;
  line-height: 1;
}
.save-btn { background-color: #0052d9; border-color: #0052d9; }
</style>
