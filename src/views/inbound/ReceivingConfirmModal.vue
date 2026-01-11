<template>
  <el-dialog v-model="visible" title="完成收货确认" width="600px">
    <el-form :model="confirmForm" label-width="120px">
      <el-form-item label="当前SKU:">
        <el-text class="mx-1" type="primary">{{ taskData.productName }} ({{ taskData.productSku }})</el-text>
      </el-form-item>

      <el-form-item label="上架库位:" required>
        <el-input v-if="taskData.binCode" v-model="taskData.binCode" disabled placeholder="已指定目标库位" />
        <el-select
            v-else
            v-model="confirmForm.binId"
            filterable
            remote
            :remote-method="searchBin"
            :loading="loadingBin"
            placeholder="搜索库位号"
            style="width: 100%"
        >
          <el-option v-for="bin in binList" :key="bin.id" :label="bin.binCode" :value="bin.id" />
        </el-select>
        <div class="strategy-tip" v-if="!taskData.binCode">
          <el-icon><InfoFilled /></el-icon>
          <span v-if="recommendedBin"> 推荐库位: <a @click="useRecommended" style="cursor:pointer;color:#409eff">{{ recommendedBin.binCode }}</a> (策略: {{ recommendedBin.reason }})</span>
          <span v-else> 请输入库位号进行搜索 (如: A-01-01)</span>
        </div>
      </el-form-item>

      <el-form-item label="实际收货数量:">
        <el-input-number v-model="confirmForm.quantity" :min="1" />
      </el-form-item>
       <el-form-item label="备注:">
        <el-input v-model="confirmForm.remark" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" class="blue-btn" @click="submit" :loading="submitting">确认完成</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, defineExpose, defineEmits } from 'vue'
import { InfoFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { completeReceiveTask, getRecommendedLocation } from '@/api/receive-task'
import { getBinPage } from '@/api/bin' // Assuming api exists

const visible = ref(false)
const submitting = ref(false)
const loadingBin = ref(false)
const emit = defineEmits(['success'])

const taskData = ref<any>({})
const recommendedBin = ref<any>(null)
const binList = ref<any[]>([])

const confirmForm = reactive({
    id: undefined,
    binId: undefined,
    quantity: 0,
    remark: ''
})

const open = async (row: any) => {
    taskData.value = row
    Object.assign(confirmForm, {
        id: row.id,
        binId: undefined,
        quantity: row.quantity, // Default to plan qty
        remark: ''
    })
    recommendedBin.value = null
    binList.value = []
    visible.value = true

    // Get Recommendation
    try {
        const res = await getRecommendedLocation(row.productId)
        if(res?.data) {
            recommendedBin.value = res.data // { id: xx, binCode: 'A01', reason: 'Same SKU' }
            // Add to list so it can be selected
            binList.value = [res.data]
            // Auto select? Maybe just show recommendation
        }
    } catch(e) {}
}

const useRecommended = () => {
    if(recommendedBin.value) {
        confirmForm.binId = recommendedBin.value.id
    }
}

const searchBin = async (query: string) => {
    if(!query) return
    loadingBin.value = true
    try {
        const res = await getBinPage({ binCode: query, page: 1, pageSize: 20 })
        if(res?.data) {
            binList.value = res.data.records
        }
    } finally {
        loadingBin.value = false
    }
}

const submit = async () => {
    if(!taskData.value.binCode && !confirmForm.binId) {
        return ElMessage.warning('请选择上架库位')
    }

    submitting.value = true
    try {
        await completeReceiveTask(confirmForm)
        ElMessage.success('收货完成')
        visible.value = false
        emit('success')
    } catch(e) { console.error(e) }
    finally { submitting.value = false }
}

defineExpose({ open })
</script>

<style scoped>
.strategy-tip { font-size: 12px; color: #e6a23c; margin-top: 5px; line-height: 1.4; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; }
</style>
