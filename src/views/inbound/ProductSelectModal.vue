<template>
  <el-dialog
    v-model="dialogVisible"
    title="添加产品"
    width="1000px"
    top="5vh"
    destroy-on-close
  >
    <div class="modal-search">
      <el-row :gutter="10" align="middle">
        <el-col :span="8">
          <el-input v-model="searchQuery.productName" placeholder="产品名称/SKU" clearable @keyup.enter="handleSearch"/>
        </el-col>
        <el-col :span="6">
          <el-button type="primary" class="blue-btn" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-col>
      </el-row>
    </div>

    <el-table
      :data="tableData"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      height="450px"
      border
      style="width: 100%; margin-top: 20px"
      row-key="id"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column prop="img" label="图片" width="80" align="center">
        <template #default="scope">
           <el-image
            v-if="scope.row.productImg"
            :src="scope.row.productImg"
            style="width: 40px; height: 40px; border-radius: 4px"
            :preview-src-list="[scope.row.productImg]"
            preview-teleported
          />
          <div v-else style="width: 40px; height: 40px; background: #f0f0f0; margin:0 auto; border-radius: 4px;"></div>
        </template>
      </el-table-column>
      <el-table-column prop="sku" label="Sku" width="150" />
      <el-table-column prop="productName" label="产品名称" min-width="200" show-overflow-tooltip />
      <el-table-column prop="categoryName" label="分类" width="150" />
      <el-table-column prop="unitName" label="单位" width="100" />
    </el-table>

    <div class="modal-pagination">
      <span class="total-text">共 {{ total }} 条</span>
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="prev, pager, next, sizes"
        :total="total"
        @size-change="handleSearch"
        @current-change="handleSearch"
      />
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" class="blue-btn" @click="confirmSelection">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { getProductPage } from '@/api/product'

const props = defineProps({
  visible: { type: Boolean, default: false }
})
const emit = defineEmits(['update:visible', 'selected'])

const dialogVisible = computed({
  get() { return props.visible },
  set(val) { emit('update:visible', val) }
})

const searchQuery = reactive({ productName: '' })
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const tableData = ref([])
const loading = ref(false)
const selectedItems = ref<any[]>([])

const handleSearch = async () => {
    loading.value = true
    try {
        const res = await getProductPage({
            page: currentPage.value,
            pageSize: pageSize.value,
            productName: searchQuery.productName || undefined
            // Backend likely handles sku search in productName or separate field.
            // Assuming simplified search for now.
        })
        if(res?.data) {
            tableData.value = res.data.records
            total.value = res.data.total
        }
    } catch(e) {
        console.error(e)
    } finally {
        loading.value = false
    }
}

const resetSearch = () => {
  searchQuery.productName = ''
  handleSearch()
}

const handleSelectionChange = (val: any[]) => {
  selectedItems.value = val
}

const confirmSelection = () => {
  if (selectedItems.value.length === 0) return
  emit('selected', JSON.parse(JSON.stringify(selectedItems.value)))
  dialogVisible.value = false
  selectedItems.value = []
}

watch(() => props.visible, (val) => {
    if(val) {
        handleSearch()
    }
})
</script>

<style scoped>
.modal-search {
  background: #f8f9fb;
  padding: 15px;
  border-radius: 4px;
}

.modal-pagination {
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.total-text {
  color: #606266;
  font-size: 14px;
}

.blue-btn {
  background-color: #0052d9;
  border-color: #0052d9;
}

.green-text { color: #67c23a; }
.red-text { color: #f56c6c; }

:deep(.el-table th.el-table__cell) {
  background-color: #f5f7fa;
  color: #303133;
}
</style>
