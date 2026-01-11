<template>
  <div class="receiving-config-container">
    <div class="header-bar">
        <el-icon @click="$router.back()" class="back-icon"><ArrowLeft /></el-icon>
        <div class="empty-space"></div>
    </div>

    <div class="main-content">
      <div class="sku-sidebar">
        <div class="sidebar-search">
             <el-input v-model="searchKeyword" placeholder="产品名称/产品SKU" :suffix-icon="Search" />
        </div>

        <div class="sidebar-list">
            <div
            v-for="(item, index) in filteredSkuList"
            :key="item.sku"
            :class="['sku-item', activeInfo.sku === item.sku ? 'active' : '', item.isValid ? 'valid' : 'invalid']"
            @click="handleSelectSku(item)"
            >
            <div class="sku-row-1">
                <span class="sku-code">{{ item.sku }}</span>
                <span class="sku-total">{{ item.totalQty }}{{ item.unit }}</span>
            </div>
            <div class="sku-name-en">{{ item.nameEn }}</div>
            <div class="sku-name-cn">{{ item.nameCn }}</div>

            <!-- 右下角对勾 (分配完成) -->
            <div class="check-mark" v-if="item.isValid">
                <el-icon color="#67c23a"><CircleCheck /></el-icon>
            </div>
            </div>
        </div>
      </div>

      <div class="config-panel" v-if="currentSku">
        <!-- 头部简要信息 -->
        <div class="product-header">
             <div class="ph-item">
                 <span class="label">Sku</span>
                 <span class="val highlight">{{ currentSku.sku }}</span>
             </div>
             <div class="ph-item">
                 <span class="label">产品名称(英)</span>
                 <span class="val">{{ currentSku.nameEn }}</span>
             </div>
             <div class="ph-item">
                 <span class="label">产品名称(中)</span>
                 <span class="val">{{ currentSku.nameCn }}</span>
             </div>
             <div class="ph-item">
                 <span class="label">总收货数量</span>
                 <span class="val">{{ currentSku.totalQty }}{{ currentSku.unit }}</span>
             </div>
        </div>

        <div class="section-title">产品信息</div>
        <div class="product-info-grid">
            <el-row :gutter="20">
                <el-col :span="6">
                    <div class="info-row"><span>长度:</span> {{ currentSku.length }}ft</div>
                    <div class="info-row"><span>体积:</span> {{ currentSku.volume }}ft³</div>
                    <div class="info-row product-images-label">产品图片:</div>
                     <div class="img-box"><img src="https://via.placeholder.com/100" /></div>
                </el-col>
                <el-col :span="6">
                    <div class="info-row"><span>宽度:</span> {{ currentSku.width }}ft</div>
                    <div class="info-row"><span>重量:</span> {{ currentSku.weight }} lb / {{ currentSku.unit }}</div>
                    <div class="info-row product-images-label">产品外包装图片:</div>
                    <div class="img-box"><img src="https://via.placeholder.com/100" /></div>
                </el-col>
                <el-col :span="6">
                     <div class="info-row"><span>高度:</span> {{ currentSku.height }}ft</div>
                     <div class="info-row"><br/></div> <!-- placeholder -->
                     <div class="info-row product-images-label">产品内包装图片:</div>
                     <div class="img-box"><img src="https://via.placeholder.com/100" /></div>
                </el-col>
            </el-row>
        </div>

        <div class="section-title">
            <span class="main-title">快捷设置</span>
        </div>

        <div class="quick-settings">
            <el-form :inline="true" size="default">
                <el-form-item label="产品托盘容量:">
                     <el-input-number v-model="batchQty" :min="1" controls-position="right" style="width: 120px" />
                     <span style="margin-left:5px">{{ currentSku.unit }}</span>
                </el-form-item>
                <el-form-item label="批量设置生产日期:">
                     <el-date-picker v-model="batchDate" type="date" placeholder="请选择日期" style="width: 150px" />
                </el-form-item>
                <el-form-item label="TI:">
                     <el-input v-model="tiValue" placeholder="请输入" style="width: 80px" />
                </el-form-item>
                <el-form-item label="HI:">
                     <el-input v-model="hiValue" placeholder="请输入" style="width: 80px" />
                </el-form-item>
            </el-form>
        </div>

        <div class="pallet-actions">
            <el-button type="primary" class="blue-btn" @click="autoSplit">新增托盘</el-button>
            <div class="allocated-info">
                已分配数量: <span :class="{'text-success': currentSku.isValid, 'text-error': !currentSku.isValid}">{{ getAllocated(currentSku) }}</span> / {{ currentSku.totalQty }} ({{ currentSku.unit }})
            </div>
        </div>

        <div class="section-title" style="margin-top: 20px">
            <span class="main-title">托盘设置</span>
            <span class="sub-desc">根据入库的数量和每个托盘的容量，自动创建对应的托盘任务。</span>
        </div>

        <div class="pallet-list">
             <div class="pallet-row" v-for="(p, idx) in currentSku.pallets" :key="idx">
                 <div class="p-field label">* No.{{ idx + 1 }}:</div>
                 <div class="p-field input-qty">
                     <el-input-number v-model="p.qty" :min="0" controls-position="right" style="width:100%" @change="validateCurrent" />
                 </div>
                 <div class="p-field unit">{{ currentSku.unit }}</div>
                 <div class="p-field input-date">
                     <el-date-picker v-model="p.produceDate" type="date" placeholder="生产日期" style="width:100%" />
                 </div>
                 <div class="p-field action">
                      <el-button link type="primary" @click="removePallet(idx)"><el-icon color="#F56C6C"><Remove /></el-icon></el-button>
                 </div>
             </div>
        </div>

        <div class="footer-actions">
             <el-button type="primary" class="blue-btn save-btn" @click="handleSaveAll">保存</el-button>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, watch } from 'vue'
import { ArrowLeft, Search, CircleCheck, Remove } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()
const searchKeyword = ref('')
const batchQty = ref(44)
const batchDate = ref('')
const tiValue = ref('')
const hiValue = ref('')

// 模拟从入库单获取的数据 (增加物理属性)
const skuList = ref([
  {
    sku: '048201004',
    nameEn: 'Frozen Scallops',
    nameCn: '10/20<Sea Spray>块冻干贝,10x4.4lb',
    totalQty: 308,
    unit: 'CS',
    weight: '44 lb/CS',
    length: '1.183',
    width: '0.854',
    height: '1.104',
    volume: '1.115',
    pallets: [] as any[],
    isValid: false
  },
  {
    sku: '048211004',
    nameEn: 'USA Scallops IQF',
    nameCn: 'U15 (10/20) (30磅)(Sea Spray)单冻干贝,6x5lb',
    totalQty: 165,
    unit: 'CS',
    weight: '30 lb/CS',
    length: '1.200',
    width: '0.900',
    height: '1.000',
    volume: '1.080',
    pallets: [] as any[],
    isValid: false
  }
])

const activeSku = ref(skuList.value[0].sku)

const filteredSkuList = computed(() => {
    if(!searchKeyword.value) return skuList.value
    return skuList.value.filter(item =>
        item.sku.includes(searchKeyword.value) ||
        item.nameEn.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
        item.nameCn.includes(searchKeyword.value)
    )
})

const currentSku = computed(() => skuList.value.find(s => s.sku === activeSku.value))
// 为了避免computed返回undefined导致type error，这里用一个辅助变量或确保总是有值
const activeInfo = computed(() => currentSku.value || skuList.value[0])

const handleSelectSku = (item: any) => {
    activeSku.value = item.sku
    // 重置快捷工具的数值，或者保留上次的？通常保留默认可以方便操作
    // batchQty.value = 44
}

// 监听批量日期变化
watch(batchDate, (newVal) => {
    if(newVal && currentSku.value) {
        currentSku.value.pallets.forEach((p:any) => p.produceDate = newVal)
    }
})

const getAllocated = (skuObj: any) => {
    if(!skuObj || !skuObj.pallets) return 0
  return skuObj.pallets.reduce((sum: number, p: any) => sum + (p.qty || 0), 0)
}

const validateCurrent = () => {
    if(!currentSku.value) return
  const allocated = getAllocated(currentSku.value)
  currentSku.value.isValid = (allocated === currentSku.value.totalQty)
}

const autoSplit = () => {
    if(!currentSku.value) return
  // Logic: 尽量用满托填充，最后剩余一个非满托
  // 如果当前已经有托盘数据，是覆盖还是追加？
  // 截图看起来像是一个生成器。这里假设是重新生成/追加未分配的
  const currentAllocated = getAllocated(currentSku.value)
  let remain = currentSku.value.totalQty - currentAllocated

  if (remain <= 0) {
      // 已经分完了，或者用户想强制加一个？
      // 这里的“新增托盘”按钮如果点击，可能只是加一行空的，或者自动算
      // 为了符合“自动拆分”的感觉：
      if (currentSku.value.pallets.length === 0) {
           // 完全重新生成
           remain = currentSku.value.totalQty
      } else {
           // 仅仅加一行
           currentSku.value.pallets.push({ qty: 0, produceDate: batchDate.value })
           validateCurrent()
           return
      }
  }

  // 重新计算列表
  const list = []
  // 清空现有？截图逻辑不是很明确，通常是根据“托盘容量”一键分完整个SKU
  // 假设点击“新增托盘/自动拆分”是根据总数重新计算所有托盘
  // 但这样会丢失已输入的日期。
  // 采用策略：清空现有，重新生成

  let tempRemain = currentSku.value.totalQty
  while (tempRemain > 0) {
    const take = Math.min(tempRemain, batchQty.value)
    list.push({ qty: take, produceDate: batchDate.value })
    tempRemain -= take
  }
  currentSku.value.pallets = list
  validateCurrent()
}

const removePallet = (idx: number) => {
    if(currentSku.value) {
        currentSku.value.pallets.splice(idx, 1)
        validateCurrent()
    }
}

const handleSaveAll = () => {
  // 检查当前SKU是否平衡（或者所有？）
  // 截图只有一个"保存"按钮在底部，应该是保存当前SKU配置？还是整个任务？
  // 通常这种界面是配置完所有SKU一起保存。

  const allReady = skuList.value.every(s => s.isValid)
  if (!allReady) {
    // 允许部分保存吗？如果只保存当前
    // ElMessage.warning('注意：还有部分产品未完成分配')
    // return
  }

  ElMessage.success('保存成功')
  // 实际保存逻辑 API调用
  // router.back()
}

// Init validation
skuList.value.forEach(x => validateCurrent())

</script>

<style scoped>
.receiving-config-container { height: 100vh; display: flex; flex-direction: column; background: #fff; }
.header-bar { height: 50px; border-bottom: 1px solid #eee; display: flex; align-items: center; padding: 0 20px; background: #fff; }
.back-icon { font-size: 20px; cursor: pointer; color: #333; }
.blue-btn { background-color: #0052d9; border-color: #0052d9; }
.save-btn { width: 100px; }

.main-content { flex: 1; display: flex; overflow: hidden; }

/* Left Sidebar */
.sku-sidebar { width: 280px; border-right: 1px solid #eee; display: flex; flex-direction: column; }
.sidebar-search { padding: 10px; border-bottom: 1px solid #eee; }
.sidebar-list { flex: 1; overflow-y: auto; }
.sku-item { padding: 15px; border-bottom: 1px solid #f5f5f5; cursor: pointer; position: relative; }
.sku-item:hover { background: #f9f9f9; }
.sku-item.active { background: #eef4ff; border-left: 3px solid #0052d9; }
.sku-row-1 { display: flex; justify-content: space-between; font-weight: bold; color: #333; font-size: 14px; margin-bottom: 5px; }
.sku-code { color: #333; }
.sku-total { color: #409eff; } /* Blue quantity */
.sku-name-en { font-size: 13px; color: #333; margin-bottom: 2px; }
.sku-name-cn { font-size: 12px; color: #999; }
.check-mark { position: absolute; bottom: 10px; right: 10px; }

/* Right Content */
.config-panel { flex: 1; padding: 20px 40px; overflow-y: auto; }

/* Header Info Table Style */
.product-header { display: flex; border-bottom: 1px solid #eee; padding-bottom: 20px; margin-bottom: 20px; }
.ph-item { flex: 1; display: flex; flex-direction: column; }
.ph-item .label { color: #999; font-size: 12px; margin-bottom: 5px; }
.ph-item .val { font-size: 14px; font-weight: 500; color: #333; }
.ph-item .val.highlight { color: #0052d9; font-weight: bold; }

/* Section Title */
.section-title { margin-bottom: 15px; display: flex; align-items: baseline; }
.section-title .main-title { font-size: 14px; font-weight: bold; border-left: 3px solid #0052d9; padding-left: 8px; color: #333; }
.section-title .sub-desc { font-size: 12px; color: red; margin-left: 10px; }

/* Product Info Grid */
.product-info-grid { margin-bottom: 30px; }
.info-row { font-size: 13px; color: #666; margin-bottom: 8px; }
.info-row span { display: inline-block; width: 40px; text-align: right; margin-right: 10px; color: #999; }
.product-images-label { margin-top: 10px; color: #333; font-weight: 500; width: auto !important; text-align: left !important; }
.img-box { width: 100px; height: 100px; border: 1px solid #ddd; padding: 2px; margin-top: 5px; }
.img-box img { width: 100%; height: 100%; object-fit: contain; }

/* Quick Settings */
.quick-settings { margin-bottom: 10px; }
.pallet-actions { display: flex; align-items: center; margin-bottom: 20px; }
.allocated-info { margin-left: auto; font-size: 14px; color: #666; }
.text-success { color: #67c23a; font-weight: bold; }
.text-error { color: #f56c6c; font-weight: bold; }

/* Pallet List */
.pallet-list { margin-bottom: 30px; }
.pallet-row { display: flex; align-items: center; margin-bottom: 15px; }
.p-field { margin-right: 10px; }
.p-field.label { width: 60px; text-align: right; font-weight: 500; color: #555; }
.p-field.input-qty { width: 140px; }
.p-field.unit { width: 30px; color: #666; font-size: 13px; }
.p-field.input-date { width: 160px; }
.p-field.action { margin-left: 10px; }

.footer-actions { margin-top: 40px; }
</style>
