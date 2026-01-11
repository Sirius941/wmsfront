<template>
  <el-dialog
    :title="form.id ? '编辑客户/供应商' : '新增客户/供应商'"
    v-model="visible"
    width="500px"
    @close="handleClose"
  >
    <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
      <el-form-item label="类型" prop="clientType">
        <el-select v-model="form.clientType" placeholder="请选择类型">
          <el-option label="供应商" :value="1" />
          <el-option label="客户" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="编号" prop="clientCode">
        <el-input v-model="form.clientCode" placeholder="请输入编号" />
      </el-form-item>
      <el-form-item label="名称" prop="clientName">
        <el-input v-model="form.clientName" placeholder="请输入名称" />
      </el-form-item>
      <el-form-item label="联系人" prop="contactPerson">
        <el-input v-model="form.contactPerson" placeholder="请输入联系人" />
      </el-form-item>
      <el-form-item label="联系电话" prop="phone">
        <el-input v-model="form.phone" placeholder="请输入联系电话" />
      </el-form-item>
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="form.email" placeholder="请输入邮箱" />
      </el-form-item>
      <el-form-item label="地址" prop="address">
        <el-input v-model="form.address" placeholder="请输入地址" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-switch
          v-model="form.status"
          :active-value="1"
          :inactive-value="0"
          active-text="启用"
          inactive-text="禁用"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="submitForm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { saveClient } from '@/api/client'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: Boolean,
  clientData: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits(['update:modelValue', 'refresh'])

const visible = ref(false)
const formRef = ref()

const form = reactive({
  id: undefined,
  clientCode: '',
  clientName: '',
  clientType: 1, // 默认为供应商
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  status: 1,
})

const rules = {
  clientType: [{ required: true, message: '请选择类型', trigger: 'change' }],
  clientCode: [{ required: true, message: '请输入编号', trigger: 'blur' }],
  clientName: [{ required: true, message: '请输入名称', trigger: 'blur' }],
}

watch(
  () => props.modelValue,
  (val) => {
    visible.value = val
    if (val) {
      if (props.clientData.id) {
        Object.assign(form, props.clientData)
      } else {
        resetForm()
      }
    }
  }
)

watch(visible, (val) => {
  emit('update:modelValue', val)
})

const resetForm = () => {
  form.id = undefined
  form.clientCode = ''
  form.clientName = ''
  form.clientType = 1
  form.contactPerson = ''
  form.phone = ''
  form.email = ''
  form.address = ''
  form.status = 1
}

const handleClose = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

const submitForm = () => {
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        await saveClient(form)
        ElMessage.success('保存成功')
        visible.value = false
        emit('refresh')
      } catch (error) {
        console.error(error)
      }
    }
  })
}
</script>
