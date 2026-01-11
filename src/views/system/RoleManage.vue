<template>
  <div class="system-container">
    <el-row :gutter="15">
      <el-col :span="8">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>角色列表</span>
              <el-button type="primary" icon="Plus" circle size="small" @click="addRole" />
            </div>
          </template>
          <div 
            v-for="role in roleList" :key="role.id" 
            :class="['role-item', activeRole === role.id ? 'active' : '']"
            @click="activeRole = role.id"
          >
            <div class="role-info">
              <span class="role-name">{{ role.name }}</span>
              <span class="role-code">{{ role.code }}</span>
            </div>
            <el-icon @click.stop="deleteRole(role.id)"><Delete /></el-icon>
          </div>
        </el-card>
      </el-col>

      <el-col :span="16">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>菜单权限配置 - {{ currentRoleName }}</span>
              <el-button type="success" icon="Check" @click="savePermissions">保存权限</el-button>
            </div>
          </template>
          <el-tree
            ref="treeRef"
            :data="permissionData"
            show-checkbox
            node-key="id"
            default-expand-all
            :props="{ label: 'title', children: 'children' }"
          />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Delete, Plus, Check } from '@element-plus/icons-vue'

const activeRole = ref('admin')
const roleList = ref([
  { id: 'admin', name: '平台管理员', code: 'admin', desc: '拥有平台的所有操作权限' },
  { id: 'product_manager', name: '产品管理员', code: 'product_manager', desc: '负责新增产品分类，产品，标签等' },
  { id: 'asset_manager', name: '仓库管理员', code: 'asset_manager', desc: '库存管理，创建入库单和出库单' },
  { id: 'picker', name: '拣货员', code: 'picker', desc: '负责完成入库收货(Receiving)' },
  { id: 'receiver', name: '收货员', code: 'receiver', desc: '负责完成出库拣货(Picking)' }
])

const currentRoleName = computed(() => roleList.value.find(r => r.id === activeRole.value)?.name)

// 模拟权限树结构 
const permissionData = [
  { 
      id: 1, title: '基础数据管理', children: [
          { id: 11, title: '分类管理' }, 
          { id: 12, title: '产品管理' }, 
          { id: 13, title: '标签管理' },
          { id: 14, title: '单位管理' }
      ] 
  },
  { 
      id: 2, title: '仓库设置', children: [
          { id: 21, title: '仓库管理' }, 
          { id: 22, title: '库区/库位管理' }
      ] 
  },
  { 
      id: 3, title: '入库管理', children: [
          { id: 31, title: '入库单创建' }, 
          { id: 32, title: '收货任务执行' }
      ] 
  },
  { 
      id: 4, title: '出库管理', children: [
          { id: 41, title: '出库单创建' }, 
          { id: 42, title: '拣货任务执行' }
      ] 
  },
  { 
      id: 5, title: '库存管理', children: [
          { id: 51, title: '库存查询' }, 
          { id: 52, title: '库存盘点' }
      ] 
  },
  { 
      id: 99, title: '系统设置', children: [
          { id: 991, title: '用户管理' }, 
          { id: 992, title: '角色权限' }
      ] 
  }
]

const addRole = () => {
    ElMessage.info('演示环境：角色列表为固定配置，暂不支持新增')
}

const deleteRole = (id: string) => {
    ElMessage.info('演示环境：系统预置角色无法删除')
}

const savePermissions = () => {
  ElMessage.success(`角色 [${currentRoleName.value}] 权限更新成功，下次登录生效`)
}
</script>

<style scoped>
.system-container { padding: 20px; background: #f5f7fa; min-height: calc(100vh - 100px); }
.search-card { margin-bottom: 15px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.role-item { 
  padding: 15px; border-radius: 4px; border: 1px solid #eee; margin-bottom: 10px;
  display: flex; justify-content: space-between; align-items: center; cursor: pointer; transition: 0.3s;
}
.role-item:hover { background: #f0f7ff; }
.role-item.active { border-color: #0052d9; background: #eef5fe; color: #0052d9; }
.role-info { display: flex; flex-direction: column; }
.role-code { font-size: 12px; color: #999; margin-top: 4px; }
</style>