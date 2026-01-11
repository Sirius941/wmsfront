<template>
  <div class="page-wrapper">
    <div class="warehouse-container">
      <div class="search-section">
        <el-row :gutter="10">
          <el-col :span="4"><el-input v-model="searchQuery.sku" placeholder="SKU" clearable /></el-col>
          <el-col :span="4"><el-input v-model="searchQuery.productName" placeholder="产品名称" clearable /></el-col>
          <el-col :span="3">
            <el-select v-model="searchQuery.storageTypeId" placeholder="存放类型" clearable style="width:100%">
               <el-option v-for="t in storageTypeList" :key="t.id" :label="t.typeName" :value="t.id" />
            </el-select>
          </el-col>
          <el-col :span="4">
              <el-select v-model="searchQuery.categoryId" placeholder="分类" clearable style="width:100%">
                <el-option v-for="c in categoryList" :key="c.id" :label="c.categoryName" :value="c.id" />
              </el-select>
          </el-col>
          <el-col :span="3">
            <el-select v-model="searchQuery.status" placeholder="状态" clearable>
              <el-option label="上架" :value="1" />
              <el-option label="下架" :value="0" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-button type="primary" class="blue-btn" @click="handleSearch">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-col>
        </el-row>

        <div class="action-btns" style="margin-top: 15px;">
          <el-button type="primary" class="blue-btn create-btn" @click="handleCreate">创建产品</el-button>
        </div>
      </div>

      <el-table :data="tableData" v-loading="loading" style="width: 100%" border height="calc(100vh - 320px)">
        <el-table-column prop="sku" label="Sku" width="120" />
        <el-table-column prop="productName" label="产品名称" min-width="180" />
        <el-table-column prop="categoryName" label="分类" min-width="150" />
        <el-table-column prop="unitName" label="单位" width="80" />
        <el-table-column prop="storageTypeName" label="存放类型" width="100" />
        <el-table-column prop="specs" label="规格" width="120" />
         <el-table-column prop="status" label="状态" width="80">
           <template #default="scope">
                <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                    {{ scope.row.status === 1 ? '上架' : '下架' }}
                </el-tag>
           </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            v-model:page-size="pageSize"
            v-model:current-page="currentPage"
            @current-change="handlePageChange"
        />
      </div>
    </div>

    <ProductDialog ref="dialogRef" @save="onSave" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ProductDialog from './ProductDialog.vue'
import { getProductPage, deleteProduct, saveProduct } from '@/api/product'
import { getCategoryList } from '@/api/category'
import { getStorageTypeList } from '@/api/storage-type'

const dialogRef = ref<any>(null)
const searchQuery = reactive({ sku: '', productName: '', storageTypeId: '', categoryId: '', status: '' as any })
const pageSize = ref(10)
const currentPage = ref(1)
const total = ref(0)
const tableData = ref<any[]>([])
const loading = ref(false)
const categoryList = ref<any[]>([])
const storageTypeList = ref<any[]>([])

// 加载搜索下拉选项
const loadOptions = async () => {
    try {
        const cRes = await getCategoryList()
        if (cRes?.data) categoryList.value = cRes.data
        const sRes = await getStorageTypeList()
        if (sRes?.data) storageTypeList.value = sRes.data
    } catch(e) { console.error(e) }
}

const handleSearch = async () => {
  loading.value = true
  try {
      const params = {
          page: currentPage.value,
          pageSize: pageSize.value,
          sku: searchQuery.sku || undefined,
          productName: searchQuery.productName || undefined,
          categoryId: searchQuery.categoryId || undefined,
          storageTypeId: searchQuery.storageTypeId || undefined,
          status: searchQuery.status === '' ? undefined : searchQuery.status
      }
      const res = await getProductPage(params)
      if (res && res.data) {
          tableData.value = res.data.records
          total.value = res.data.total
      } else {
          tableData.value = []
          total.value = 0
      }
  } catch(e) { console.error(e) }
  finally { loading.value = false }
}

const resetSearch = () => {
  Object.assign(searchQuery, { sku: '', productName: '', storageTypeId: '', categoryId: '', status: '' })
  handleSearch()
}

const handlePageChange = (page: number) => {
    currentPage.value = page
    handleSearch()
}

const handleCreate = () => dialogRef.value.open()
const handleEdit = (row: any) => dialogRef.value.edit(row)

const handleDelete = (row: any) => {
    ElMessageBox.confirm(`确定删除产品 ${row.productName}?`).then(async() => {
        try {
            await deleteProduct(row.id)
            ElMessage.success('删除成功')
            handleSearch()
        } catch(e) { console.error(e) }
    })
}

const onSave = async (formData: any) => {
  try {
      await saveProduct(formData)
      ElMessage.success(formData.id ? '更新成功' : '创建成功')
      handleSearch()
  } catch(e) { console.error(e) }
}

onMounted(() => {
    handleSearch()
    loadOptions()
})
</script>
