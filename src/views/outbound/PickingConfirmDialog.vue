<template>
  <el-dialog v-model="visible" title="拣货下架确认" width="650px">
    <el-form :model="form" label-width="120px">
      <el-form-item label="待拣产品:">
        <el-text type="primary" bold>{{ taskData.productName }} ({{ taskData.productSku }})</el-text>
      </el-form-item>
      
      <el-form-item label="来源库位:">
         <el-input v-model="taskData.binCode" disabled />
          <div class="strategy-desc" v-if="taskData.binCode">
             <el-icon><InfoFilled /></el-icon> 请从指定库位下架
          </div>
      </el-form-item>

      <el-form-item label="实际拣货数量:">
        <el-input-number v-model="form.quantity" :max="taskData.quantity" :min="0" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" class="blue-btn" @click="submit" :loading="submitting">确认完成拣货</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { InfoFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { savePickTask, completePickTask } from '@/api/pick-task'

const visible = ref(false)
const submitting = ref(false)
const taskData = ref<any>({})
const form = reactive({ quantity: 0 })

const emit = defineEmits(['success'])

const open = (row: any) => {
  taskData.value = { ...row }
  form.quantity = row.quantity
  visible.value = true
}

const submit = async () => {
    // Validate?
    
  submitting.value = true
  try {
      // 1. Update task with real picked quantity (if differs)
      // Although user usually picks exactly what's assigned unless short-pick.
      // API pattern: update then complete.
      await savePickTask({
          id: taskData.value.id,
          quantity: form.quantity
      })

      // 2. Complete
      await completePickTask(taskData.value.id)
      
      ElMessage.success('拣货完成')
      visible.value = false
      emit('success')
  } catch(e) { console.error(e) }
  finally { submitting.value = false }
}

defineExpose({ open })
</script>

<style scoped>
.strategy-desc { font-size: 12px; color: #e6a23c; margin-top: 8px; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; }
</style>