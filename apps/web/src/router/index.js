import { createRouter, createWebHistory } from 'vue-router';
const routes = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('@/views/login/index.vue'),
        meta: { title: '登录', requiresAuth: false },
    },
    {
        path: '/',
        component: () => import('@/layouts/BasicLayout.vue'),
        redirect: '/dashboard',
        children: [
            {
                path: 'dashboard',
                name: 'Dashboard',
                component: () => import('@/views/dashboard/index.vue'),
                meta: { title: '工作台', icon: 'HomeFilled', permission: 'dashboard' },
            },
            // 汽车维修模块
            {
                path: 'repair',
                name: 'Repair',
                redirect: '/repair/order',
                meta: { title: '汽车维修', icon: 'Tools', permission: 'repair' },
                children: [
                    {
                        path: 'order',
                        name: 'RepairOrder',
                        component: () => import('@/views/repair/order/index.vue'),
                        meta: { title: '接车登记', permission: 'repair:order' },
                    },
                    {
                        path: 'order/:id',
                        name: 'RepairOrderDetail',
                        component: () => import('@/views/repair/order/detail.vue'),
                        meta: { title: '工单详情', hidden: true, permission: 'repair:order' },
                    },
                    {
                        path: 'dispatch',
                        name: 'RepairDispatch',
                        component: () => import('@/views/repair/dispatch/index.vue'),
                        meta: { title: '维修派工', permission: 'repair:dispatch' },
                    },
                    {
                        path: 'material',
                        name: 'RepairMaterial',
                        component: () => import('@/views/repair/material/index.vue'),
                        meta: { title: '配件领料', permission: 'repair:material' },
                    },
                    {
                        path: 'settlement',
                        name: 'RepairSettlement',
                        component: () => import('@/views/repair/settlement/index.vue'),
                        meta: { title: '维修结账', permission: 'repair:settlement' },
                    },
                ],
            },
            // 仓库管理模块
            {
                path: 'warehouse',
                name: 'Warehouse',
                redirect: '/warehouse/material',
                meta: { title: '仓库管理', icon: 'Box', permission: 'warehouse' },
                children: [
                    {
                        path: 'material',
                        name: 'Material',
                        component: () => import('@/views/warehouse/material/index.vue'),
                        meta: { title: '配件档案', permission: 'warehouse:material' },
                    },
                    {
                        path: 'stock',
                        name: 'Stock',
                        component: () => import('@/views/warehouse/stock/index.vue'),
                        meta: { title: '库存管理', permission: 'warehouse:stock' },
                    },
                    {
                        path: 'inbound',
                        name: 'StockInbound',
                        component: () => import('@/views/warehouse/inbound/index.vue'),
                        meta: { title: '入库管理', permission: 'warehouse:inbound' },
                    },
                    {
                        path: 'outbound',
                        name: 'StockOutbound',
                        component: () => import('@/views/warehouse/outbound/index.vue'),
                        meta: { title: '出库管理', permission: 'warehouse:outbound' },
                    },
                    {
                        path: 'check',
                        name: 'StockCheck',
                        component: () => import('@/views/warehouse/check/index.vue'),
                        meta: { title: '库存盘点', permission: 'warehouse:check' },
                    },
                ],
            },
            // 采购管理模块
            {
                path: 'purchase',
                name: 'Purchase',
                redirect: '/purchase/order',
                meta: { title: '采购管理', icon: 'ShoppingCart', permission: 'purchase' },
                children: [
                    {
                        path: 'order',
                        name: 'PurchaseOrder',
                        component: () => import('@/views/purchase/order/index.vue'),
                        meta: { title: '采购订单', permission: 'purchase:order' },
                    },
                    {
                        path: 'inbound',
                        name: 'PurchaseInbound',
                        component: () => import('@/views/purchase/inbound/index.vue'),
                        meta: { title: '采购入库', permission: 'purchase:inbound' },
                    },
                    {
                        path: 'return',
                        name: 'PurchaseReturn',
                        component: () => import('@/views/purchase/return/index.vue'),
                        meta: { title: '采购退货', permission: 'purchase:return' },
                    },
                    {
                        path: 'supplier',
                        name: 'Supplier',
                        component: () => import('@/views/purchase/supplier/index.vue'),
                        meta: { title: '供应商管理', permission: 'purchase:supplier' },
                    },
                ],
            },
            // 销售管理模块
            {
                path: 'sales',
                name: 'Sales',
                redirect: '/sales/cash',
                meta: { title: '销售管理', icon: 'Sell', permission: 'sales' },
                children: [
                    {
                        path: 'cash',
                        name: 'SalesCash',
                        component: () => import('@/views/sales/cash/index.vue'),
                        meta: { title: '现款销售', permission: 'sales:cash' },
                    },
                    {
                        path: 'customer',
                        name: 'Customer',
                        component: () => import('@/views/sales/customer/index.vue'),
                        meta: { title: '客户管理', permission: 'sales:customer' },
                    },
                ],
            },
            // 财务管理模块
            {
                path: 'finance',
                name: 'Finance',
                redirect: '/finance/payable',
                meta: { title: '财务管理', icon: 'Money', permission: 'finance' },
                children: [
                    {
                        path: 'payable',
                        name: 'Payable',
                        component: () => import('@/views/finance/payable/index.vue'),
                        meta: { title: '应付账款', permission: 'finance:payable' },
                    },
                    {
                        path: 'payment',
                        name: 'Payment',
                        component: () => import('@/views/finance/payment/index.vue'),
                        meta: { title: '付款登记', permission: 'finance:payment' },
                    },
                    {
                        path: 'invoice',
                        name: 'Invoice',
                        component: () => import('@/views/finance/invoice/index.vue'),
                        meta: { title: '发票管理', permission: 'finance:invoice' },
                    },
                ],
            },
            // 系统设置
            {
                path: 'system',
                name: 'System',
                redirect: '/system/user',
                meta: { title: '系统设置', icon: 'Setting', permission: 'system' },
                children: [
                    {
                        path: 'user',
                        name: 'User',
                        component: () => import('@/views/system/user/index.vue'),
                        meta: { title: '用户管理', permission: 'system:user' },
                    },
                    {
                        path: 'role',
                        name: 'Role',
                        component: () => import('@/views/system/role/index.vue'),
                        meta: { title: '角色权限', permission: 'system:role' },
                    },
                    {
                        path: 'dict',
                        name: 'Dict',
                        component: () => import('@/views/system/dict/index.vue'),
                        meta: { title: '数据字典', permission: 'system:dict' },
                    },
                ],
            },
        ],
    },
    {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: () => import('@/views/error/404.vue'),
    },
];
const router = createRouter({
    history: createWebHistory(),
    routes,
});
// 路由守卫
router.beforeEach(async (to, _from, next) => {
    // 设置页面标题
    document.title = `${to.meta.title || ''} - 美孚汽修管理系统`;
    // 检查是否需要登录
    const token = localStorage.getItem('token');
    if (to.meta.requiresAuth === false) {
        next();
        return;
    }
    if (!token) {
        if (to.path !== '/login') {
            next('/login');
        }
        else {
            next();
        }
        return;
    }
    // 如果是登录页面，已登录则跳转首页
    if (to.path === '/login') {
        next('/dashboard');
        return;
    }
    // 权限检查 - 动态导入以避免循环依赖
    const { usePermissionStore } = await import('@/stores/permission');
    const permissionStore = usePermissionStore();
    // 如果还没加载权限，先加载
    if (!permissionStore.isLoaded) {
        const success = await permissionStore.fetchPermissions();
        if (!success) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            next('/login');
            return;
        }
    }
    // 检查路由权限
    const permission = to.meta.permission;
    if (permission && !permissionStore.hasPermission(permission)) {
        // 无权限，跳转到首页
        next('/dashboard');
        return;
    }
    next();
});
export default router;
//# sourceMappingURL=index.js.map