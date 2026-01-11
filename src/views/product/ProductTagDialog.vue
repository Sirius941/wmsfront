<template>
  <el-dialog v-model="visible" :title="isEdit ? '编辑标签' : '新建标签'" width="500px">
    <el-form :model="form" label-width="120px">
      <el-form-item label="标签名称" required>
        <el-input v-model="form.tagName" placeholder="请输入标签名称" />
      </el-form-item>
       <el-form-item label="标签编码" required>
        <el-input v-model="form.tagCode" placeholder="请输入标签编码" />
      </el-form-item>
       <el-form-item label="标签颜色">
        <el-color-picker v-model="form.color" />
      </el-form-item>
      <el-form-item label="状态" required>
         <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
         </el-radio-group>
      </el-form-item>
      <el-form-item label="备注">
         <el-input v-model="form.remark" type="textarea" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" class="blue-btn" @click="save">保存</el-button>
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
    tagName: '',
    tagCode: '',
    color: '#409EFF',
    status: 1,
    remark: ''
}

const form = reactive({ ...initialForm })

const open = () => { isEdit.value = false; Object.assign(form, initialForm); visible.value = true; }
const edit = (row: any) => { isEdit.value = true; Object.assign(form, JSON.parse(JSON.stringify(row))); visible.value = true; }

const save = () => {
    if (!form.tagName || !form.tagCode) return
    emit('save', { ...form })
    visible.value = false
}

defineExpose({ open, edit })
</script>

<style scoped>
.product-picker-panel {
  border: 1px solid #dcdfe6;
  padding: 10px;
  margin-top: 5px;
  background: #f8f9fb;
  border-radius: 4px;
}
.picker-col { border-right: 1px solid #eee; height: 200px; overflow-y: auto; }
.picker-item {
  padding: 8px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.picker-item:hover { background: #eef5fe; color: #0052d9; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; }
</style>
