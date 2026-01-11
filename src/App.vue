<template>
  <router-view v-if="$route.path === '/login'" />
  <el-container v-else class="layout-container">
    <el-aside width="240px" class="sidebar">
      <div class="logo-area">WMS 管理系统</div>
      <div class="user-info-area" v-if="userStore.username">
        欢迎, {{ userStore.username }}
        <el-tag size="small" type="info">{{ userStore.role }}</el-tag>
      </div>

      <el-menu
        :default-active="$route.path"
        router
        class="el-menu-vertical"
        background-color="#001529"
        text-color="#fff"
        active-text-color="#409eff"
        unique-opened
      >
        <el-menu-item index="/">
          <el-icon><DataBoard /></el-icon>
          <span>首页</span>
        </el-menu-item>

        <!-- 仓库模块: admin, asset_manager -->
        <el-sub-menu index="warehouse" v-if="checkPermission(['admin', 'asset_manager'])">
          <template #title>
            <el-icon><OfficeBuilding /></el-icon>
            <span>仓库模块</span>
          </template>
          <el-menu-item index="/warehouse">仓库管理</el-menu-item>
          <el-menu-item index="/location">库位管理</el-menu-item>
          <el-menu-item index="/shelf">货架管理</el-menu-item>
          <el-menu-item index="/zone">库区管理</el-menu-item>
        </el-sub-menu>

        <!-- 产品模块: admin, product_manager -->
        <el-sub-menu index="product" v-if="checkPermission(['admin', 'product_manager'])">
          <template #title>
            <el-icon><Box /></el-icon>
            <span>产品模块</span>
          </template>
          <el-menu-item index="/category">分类管理</el-menu-item>
          <el-menu-item index="/unit">单位</el-menu-item>
          <el-menu-item index="/storage-type">存放类型</el-menu-item>
          <el-menu-item index="/product-list">产品</el-menu-item>
          <el-menu-item index="/product-tag">产品标签</el-menu-item>
        </el-sub-menu>

        <!-- 库存模块: admin, asset_manager -->
        <el-sub-menu index="storage" v-if="checkPermission(['admin', 'asset_manager'])">
          <template #title>
            <el-icon><PieChart /></el-icon>
            <span>库存模块</span>
          </template>
          <el-menu-item index="/inventory-detail">库存详情</el-menu-item>
        </el-sub-menu>

        <!-- 入库模块: admin, asset_manager, picker(入库收货) -->
        <el-sub-menu index="inbound" v-if="checkPermission(['admin', 'asset_manager', 'picker'])">
          <template #title>
            <el-icon><Download /></el-icon>
            <span>入库模块</span>
          </template>
          <!-- 创建入库单: admin, asset_manager -->
          <el-menu-item index="/inbound-order" v-if="checkPermission(['admin', 'asset_manager'])">入库单管理</el-menu-item>
          <!-- 收货任务: admin, picker -->
          <el-menu-item index="/receive-task" v-if="checkPermission(['admin', 'picker'])">收货任务</el-menu-item>
        </el-sub-menu>

        <!-- 出库模块: admin, asset_manager, receiver(出库拣货) -->
        <el-sub-menu index="outbound" v-if="checkPermission(['admin', 'asset_manager', 'receiver'])">
          <template #title>
            <el-icon><Upload /></el-icon>
            <span>出库模块</span>
          </template>
          <!-- 出库单: admin, asset_manager -->
          <el-menu-item index="/outbound-order" v-if="checkPermission(['admin', 'asset_manager'])">出库单</el-menu-item>
          <!-- 拣货任务: admin, receiver -->
          <el-menu-item index="/picking-task" v-if="checkPermission(['admin', 'receiver'])">拣货任务</el-menu-item>
        </el-sub-menu>

        <!-- 客户/供应商: admin, asset_manager, product_manager -->
        <el-menu-item index="/client" v-if="checkPermission(['admin', 'asset_manager', 'product_manager'])">
          <el-icon><User /></el-icon>
          <span>客户/供应商</span>
        </el-menu-item>

        <!-- 系统模块: admin -->
        <el-sub-menu index="system" v-if="checkPermission(['admin'])">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统模块</span>
          </template>
          <el-menu-item index="/user-manage">用户管理</el-menu-item>
          <el-menu-item index="/role-auth">权限与角色</el-menu-item>
        </el-sub-menu>

        <el-menu-item index="/logout" @click="handleLogout">
          <el-icon><SwitchButton /></el-icon>
          <span>退出登录</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-main class="main-body">
      <router-view />
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import {
  OfficeBuilding, Box, PieChart, Download,
  Upload, User, Setting, DataBoard, SwitchButton
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const router = useRouter()

const checkPermission = (allowedRoles: string[]) => {
  if (!userStore.role) return false
  if (userStore.role === 'admin') return true // 超级管理员拥有所有权限
  return allowedRoles.includes(userStore.role)
}

const handleLogout = () => {
  userStore.clearUserInfo()
  router.push('/login')
}
</script>

<style>
/* 确保全屏显示 */
.user-info-area {
  padding: 10px 20px;
  color: #fff;
  font-size: 14px;
  background-color: #002140;
}


<style>
/* 确保全屏显示 */
html, body, #app {
  height: 100%;
  margin: 0;
  padding: 0;
}

.layout-container {
  height: 100vh;
}

.sidebar {
  background-color: #001529;
  border-right: none;
}

.logo-area {
  height: 60px;
  line-height: 60px;
  text-align: center;
  color: #409eff;
  font-size: 18px;
  font-weight: bold;
  background-color: #002140;
}

.el-menu-vertical {
  border-right: none;
}

.main-body {
  background-color: #f0f2f5;
  padding: 0;
  overflow-y: auto;
}
</style>
