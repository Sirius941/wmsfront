import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

import WarehouseList from '../views/warehouse/WarehouseList.vue'
import ZoneList from '../views/warehouse/ZoneList.vue'
import CategoryList from '../views/product/CategoryList.vue'
import UnitList from '../views/product/UnitList.vue'
import StorageTypeList from '../views/product/StorageTypeList.vue'
import ProductTagList from '../views/product/ProductTagList.vue'
import StorageDetails from '../views/storage/StorageDetails.vue'
import CreateInboundOrder from '../views/inbound/CreateInboundOrder.vue'
import ReceivingTaskList from '../views/inbound/ReceivingTaskList.vue'
import OutboundOrderList from '../views/outbound/OutboundOrderList.vue'
import PickingTaskList from '../views/outbound/PickingTaskList.vue'
import Dashboard from '../views/Dashboard.vue'
import Login from '../views/Login.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '登录', hidden: true },
  },
  {
    path: '/',
    redirect: '/dashboard', // 默认重定向到 Dashboard
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { title: '首页概览', icon: 'HomeFilled' },
  },
  {
    path: '/warehouse', // 访问路径是 http://localhost:5173/warehouse
    name: 'WarehouseList',
    component: WarehouseList,
  },
  {
    path: '/zone', // 访问路径是 http://localhost:5173/zone
    name: 'ZoneList',
    component: ZoneList,
  },
  {
    path: '/shelf',
    name: 'ShelfList',
    component: () => import('../views/warehouse/ShelfList.vue'),
  },
  {
    path: '/location',
    name: 'LocationList',
    component: () => import('../views/warehouse/LocationList.vue'),
  },
  {
    path: '/category',
    name: 'CategoryList',
    component: CategoryList,
    meta: { title: '分类管理' },
  },
  {
    path: '/unit',
    name: 'UnitList',
    component: UnitList,
    meta: { title: '单位管理' },
  },
  {
    path: '/storage-type',
    name: 'StorageTypeList',
    component: StorageTypeList,
    meta: { title: '存放类型' },
  },
  {
    path: '/product-list',
    name: 'ProductList',
    component: () => import('../views/product/ProductList.vue'),
    meta: { title: '产品管理' },
  },
  {
    path: '/product-tag',
    name: 'ProductTagList',
    component: ProductTagList,
    meta: { title: '产品标签' },
  },
  {
    path: '/inventory-detail',
    name: 'StorageDetails',
    component: StorageDetails,
    meta: { title: '库存详情' },
  },
  {
    path: '/inbound-order',
    name: 'InboundOrderList',
    component: () => import('../views/inbound/InboundOrderList.vue'),
    meta: { title: '入库单管理' },
  },
  {
    path: '/inbound-order/create',
    name: 'CreateInboundOrder',
    component: CreateInboundOrder,
    meta: { title: '创建入库单' },
  },
  {
    path: '/inbound-order/detail/:id',
    name: 'InboundOrderDetail',
    component: () => import('../views/inbound/InboundOrderDetail.vue'),
    meta: { title: '入库单详情' },
  },
  {
    path: '/receive-task',
    name: 'ReceivingTask',
    component: ReceivingTaskList,
    meta: { title: '收货任务管理' },
  },
  {
    path: '/inbound/receiving-config/:orderNo', // 接收单号参数
    name: 'ReceivingConfig',
    component: () => import('../views/inbound/ReceivingConfig.vue'),
    meta: { title: '托盘收货配置' },
  },
  {
    path: '/outbound-order',
    name: 'OutboundOrderList',
    component: OutboundOrderList,
    meta: { title: '出库单管理', activeMenu: '/outbound/order' },
  },
  {
    path: '/picking-task',
    name: 'PickingTaskList',
    component: PickingTaskList,
    meta: { title: '拣货任务管理', activeMenu: '/outbound/picking' },
  },
  {
    path: '/outbound/picking-config/:orderNo',
    name: 'PickingConfig',
    component: () => import('../views/outbound/PickingConfig.vue'),
    meta: { title: '创建拣货任务', activeMenu: '/outbound/picking' },
  },
  {
    path: '/user-manage',
    name: 'UserManage',
    component: () => import('../views/system/UserManage.vue'),
    meta: { title: '用户管理' },
  },
  {
    path: '/role-auth',
    name: 'RoleManage',
    component: () => import('../views/system/RoleManage.vue'),
    meta: { title: '权限角色' },
  },
  {
    path: '/client',
    name: 'ClientList',
    component: () => import('../views/client/ClientList.vue'),
    meta: { title: '客户供应商' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.path !== '/login' && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
