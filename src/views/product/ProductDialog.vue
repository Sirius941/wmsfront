<script setup lang="ts">
import { ref, reactive, defineExpose, defineEmits, onMounted } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { getCategoryList } from '@/api/category'
import { getUnitList } from '@/api/unit'
import { getStorageTypeList } from '@/api/storage-type'
import { uploadFile } from '@/api/common'
import type { UploadProps, UploadUserFile } from 'element-plus'

const visible = ref(false)
const isEdit = ref(false)
const emit = defineEmits(['save'])

const initialForm = {
  id: undefined,
  sku: '',
  productName: '',
  categoryId: '',
  unitId: '',
  storageTypeId: '',
  specs: '',
  status: 1,
  remark: '',
  imgUrl: ''
}

const form = reactive({ ...initialForm })
const categoryList = ref<any[]>([])
const unitList = ref<any[]>([])
const storageTypeList = ref<any[]>([])
const fileList = ref<UploadUserFile[]>([])

// 加载下拉选项
const loadOptions = async () => {
    try {
        const [cRes, uRes, sRes] = await Promise.all([
            getCategoryList(),
            getUnitList(),
            getStorageTypeList()
        ])
        if (cRes?.data) categoryList.value = cRes.data
        if (uRes?.data) unitList.value = uRes.data
        if (sRes?.data) storageTypeList.value = sRes.data
    } catch(e) { console.error(e) }
}

const open = () => {
  isEdit.value = false
  visible.value = true
  Object.assign(form, initialForm)
  fileList.value = []
  loadOptions()
}

const edit = (row: any) => {
  isEdit.value = true
  visible.value = true
  Object.assign(form, JSON.parse(JSON.stringify(row)))

  if (form.imgUrl) {
    fileList.value = [{ name: 'image', url: form.imgUrl }]
  } else {
    fileList.value = []
  }

  loadOptions()
}

const handleUploadRequest = async (options: any) => {
  try {
    const res = await uploadFile(options.file)
    // 根据实际后端返回结构取值，假设 res.data 是文件URL
    return res.data
  } catch (error) {
    return Promise.reject(error)
  }
}

const handleSuccess: UploadProps['onSuccess'] = (response, uploadFile) => {
  // response 是 handleUploadRequest 返回的值
  form.imgUrl = response
}

const handleRemove: UploadProps['onRemove'] = (uploadFile, uploadFiles) => {
  form.imgUrl = ''
  fileList.value = []
}

const submit = () => {
    if (!form.sku || !form.productName) return
    emit('save', { ...form })
    visible.value = false
}

defineExpose({ open, edit })
</script>

<template>
  <el-dialog v-model="visible" title="创建/编辑产品" width="800px" top="5vh">
    <el-form :model="form" label-width="120px" label-position="left">
      <div class="form-title">基本信息</div>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="产品名称" required><el-input v-model="form.productName" /></el-form-item>
          <el-form-item label="Sku" required>
            <el-input v-model="form.sku" placeholder="请输入SKU" />
          </el-form-item>
          <el-form-item label="规格"><el-input v-model="form.specs" /></el-form-item>
          <el-form-item label="单位" required>
             <el-select v-model="form.unitId" style="width:100%" placeholder="请选择单位">
                <el-option v-for="u in unitList" :key="u.id" :label="u.unitName" :value="u.id" />
             </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="分类" required>
              <el-select v-model="form.categoryId" style="width:100%" placeholder="请选择分类">
                <el-option v-for="c in categoryList" :key="c.id" :label="c.categoryName" :value="c.id" />
              </el-select>
          </el-form-item>
          <el-form-item label="存放类型" required>
              <el-select v-model="form.storageTypeId" style="width:100%" placeholder="请选择存放类型">
                <el-option v-for="t in storageTypeList" :key="t.id" :label="t.typeName" :value="t.id" />
              </el-select>
          </el-form-item>
          <el-form-item label="状态" required>
            <el-radio-group v-model="form.status">
                <el-radio :value="1">上架</el-radio>
                <el-radio :value="0">下架</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="产品图片">
         <el-upload
           v-model:file-list="fileList"
           action="#"
           list-type="picture-card"
           :http-request="handleUploadRequest"
           :on-success="handleSuccess"
           :on-remove="handleRemove"
           :limit="1"
         >
           <el-icon><Plus /></el-icon>
         </el-upload>
      </el-form-item>

      <el-form-item label="备注"><el-input v-model="form.remark" type="textarea" /></el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">返回</el-button>
      <el-button type="primary" class="blue-btn" @click="submit">保存</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.form-title { font-weight: bold; border-left: 4px solid #0052d9; padding-left: 10px; margin-bottom: 20px; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; }
</style>
