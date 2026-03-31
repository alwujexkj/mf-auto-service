-- 权限系统初始数据

-- 清空旧数据
DELETE FROM sys_role_permission;
DELETE FROM sys_permission;
DELETE FROM sys_role;
DELETE FROM sys_user;

-- 角色数据
INSERT INTO sys_role (id, name, code, description, status, created_at, updated_at) VALUES
(1, '超级管理员', 'admin', '系统超级管理员，拥有所有权限', 1, NOW(), NOW()),
(2, '业务员', 'salesman', '负责接车、开单等业务操作', 1, NOW(), NOW()),
(3, '仓库管理员', 'warehouse', '负责配件入库、出库、盘点等操作', 1, NOW(), NOW()),
(4, '维修技师', 'technician', '负责维修、派工等操作', 1, NOW(), NOW()),
(5, '财务', 'finance', '负责结账、付款等财务操作', 1, NOW(), NOW());

-- 权限数据
INSERT INTO sys_permission (id, name, code, type, parent_id, path, icon, sort, status, created_at, updated_at) VALUES
-- 工作台
(0, '工作台', 'dashboard', 'menu', NULL, '/dashboard', 'HomeFilled', 0, 1, NOW(), NOW()),

-- 系统管理
(1, '系统管理', 'system', 'menu', NULL, '/system', 'Setting', 1, 1, NOW(), NOW()),
(2, '用户管理', 'system:user', 'menu', 1, '/system/user', 'User', 1, 1, NOW(), NOW()),
(201, '新增用户', 'system:user:create', 'button', 2, NULL, NULL, 1, 1, NOW(), NOW()),
(202, '编辑用户', 'system:user:edit', 'button', 2, NULL, NULL, 2, 1, NOW(), NOW()),
(203, '删除用户', 'system:user:delete', 'button', 2, NULL, NULL, 3, 1, NOW(), NOW()),
(204, '重置密码', 'system:user:resetPwd', 'button', 2, NULL, NULL, 4, 1, NOW(), NOW()),
(3, '角色管理', 'system:role', 'menu', 1, '/system/role', 'UserFilled', 2, 1, NOW(), NOW()),
(301, '新增角色', 'system:role:create', 'button', 3, NULL, NULL, 1, 1, NOW(), NOW()),
(302, '编辑角色', 'system:role:edit', 'button', 3, NULL, NULL, 2, 1, NOW(), NOW()),
(303, '删除角色', 'system:role:delete', 'button', 3, NULL, NULL, 3, 1, NOW(), NOW()),
(4, '数据字典', 'system:dict', 'menu', 1, '/system/dict', 'Collection', 3, 1, NOW(), NOW()),
(5, '审计日志', 'system:audit', 'menu', 1, '/system/audit', 'Document', 4, 1, NOW(), NOW()),
(501, '导出日志', 'system:audit:export', 'button', 5, NULL, NULL, 1, 1, NOW(), NOW()),

-- 维修管理
(10, '汽车维修', 'repair', 'menu', NULL, '/repair', 'Tools', 2, 1, NOW(), NOW()),
(11, '接车登记', 'repair:order', 'menu', 10, '/repair/order', 'Document', 1, 1, NOW(), NOW()),
(1101, '新增接车单', 'repair:order:create', 'button', 11, NULL, NULL, 1, 1, NOW(), NOW()),
(1102, '编辑接车单', 'repair:order:edit', 'button', 11, NULL, NULL, 2, 1, NOW(), NOW()),
(1103, '删除接车单', 'repair:order:delete', 'button', 11, NULL, NULL, 3, 1, NOW(), NOW()),
(1104, '审核接车单', 'repair:order:audit', 'button', 11, NULL, NULL, 4, 1, NOW(), NOW()),
(12, '维修派工', 'repair:dispatch', 'menu', 10, '/repair/dispatch', 'Calendar', 2, 1, NOW(), NOW()),
(1201, '新增派工', 'repair:dispatch:create', 'button', 12, NULL, NULL, 1, 1, NOW(), NOW()),
(1202, '编辑派工', 'repair:dispatch:edit', 'button', 12, NULL, NULL, 2, 1, NOW(), NOW()),
(1203, '完成派工', 'repair:dispatch:complete', 'button', 12, NULL, NULL, 3, 1, NOW(), NOW()),
(13, '配件领料', 'repair:material', 'menu', 10, '/repair/material', 'Box', 3, 1, NOW(), NOW()),
(1301, '新增领料', 'repair:material:create', 'button', 13, NULL, NULL, 1, 1, NOW(), NOW()),
(1302, '审核领料', 'repair:material:audit', 'button', 13, NULL, NULL, 2, 1, NOW(), NOW()),
(14, '维修结账', 'repair:settlement', 'menu', 10, '/repair/settlement', 'Money', 4, 1, NOW(), NOW()),
(1401, '确认结账', 'repair:settlement:confirm', 'button', 14, NULL, NULL, 1, 1, NOW(), NOW()),
(1402, '打印结算单', 'repair:settlement:print', 'button', 14, NULL, NULL, 2, 1, NOW(), NOW()),

-- 仓库管理
(20, '仓库管理', 'warehouse', 'menu', NULL, '/warehouse', 'Box', 3, 1, NOW(), NOW()),
(21, '配件档案', 'warehouse:material', 'menu', 20, '/warehouse/material', 'Document', 1, 1, NOW(), NOW()),
(2101, '新增配件', 'warehouse:material:create', 'button', 21, NULL, NULL, 1, 1, NOW(), NOW()),
(2102, '编辑配件', 'warehouse:material:edit', 'button', 21, NULL, NULL, 2, 1, NOW(), NOW()),
(2103, '删除配件', 'warehouse:material:delete', 'button', 21, NULL, NULL, 3, 1, NOW(), NOW()),
(22, '库存管理', 'warehouse:stock', 'menu', 20, '/warehouse/stock', 'DataBoard', 2, 1, NOW(), NOW()),
(23, '入库管理', 'warehouse:inbound', 'menu', 20, '/warehouse/inbound', 'Download', 3, 1, NOW(), NOW()),
(2301, '新增入库', 'warehouse:inbound:create', 'button', 23, NULL, NULL, 1, 1, NOW(), NOW()),
(2302, '审核入库', 'warehouse:inbound:audit', 'button', 23, NULL, NULL, 2, 1, NOW(), NOW()),
(24, '出库管理', 'warehouse:outbound', 'menu', 20, '/warehouse/outbound', 'Upload', 4, 1, NOW(), NOW()),
(2401, '新增出库', 'warehouse:outbound:create', 'button', 24, NULL, NULL, 1, 1, NOW(), NOW()),
(2402, '审核出库', 'warehouse:outbound:audit', 'button', 24, NULL, NULL, 2, 1, NOW(), NOW()),
(25, '库存盘点', 'warehouse:check', 'menu', 20, '/warehouse/check', 'DataAnalysis', 5, 1, NOW(), NOW()),
(2501, '新增盘点', 'warehouse:check:create', 'button', 25, NULL, NULL, 1, 1, NOW(), NOW()),
(2502, '审核盘点', 'warehouse:check:audit', 'button', 25, NULL, NULL, 2, 1, NOW(), NOW()),

-- 采购管理
(30, '采购管理', 'purchase', 'menu', NULL, '/purchase', 'ShoppingCart', 4, 1, NOW(), NOW()),
(31, '采购订单', 'purchase:order', 'menu', 30, '/purchase/order', 'Document', 1, 1, NOW(), NOW()),
(3101, '新增采购订单', 'purchase:order:create', 'button', 31, NULL, NULL, 1, 1, NOW(), NOW()),
(3102, '编辑采购订单', 'purchase:order:edit', 'button', 31, NULL, NULL, 2, 1, NOW(), NOW()),
(3103, '删除采购订单', 'purchase:order:delete', 'button', 31, NULL, NULL, 3, 1, NOW(), NOW()),
(3104, '审核采购订单', 'purchase:order:audit', 'button', 31, NULL, NULL, 4, 1, NOW(), NOW()),
(32, '采购入库', 'purchase:inbound', 'menu', 30, '/purchase/inbound', 'Download', 2, 1, NOW(), NOW()),
(33, '采购退货', 'purchase:return', 'menu', 30, '/purchase/return', 'RefreshLeft', 3, 1, NOW(), NOW()),
(34, '供应商管理', 'purchase:supplier', 'menu', 30, '/purchase/supplier', 'OfficeBuilding', 4, 1, NOW(), NOW()),
(3401, '新增供应商', 'purchase:supplier:create', 'button', 34, NULL, NULL, 1, 1, NOW(), NOW()),
(3402, '编辑供应商', 'purchase:supplier:edit', 'button', 34, NULL, NULL, 2, 1, NOW(), NOW()),
(3403, '删除供应商', 'purchase:supplier:delete', 'button', 34, NULL, NULL, 3, 1, NOW(), NOW()),

-- 销售管理
(40, '销售管理', 'sales', 'menu', NULL, '/sales', 'Sell', 5, 1, NOW(), NOW()),
(41, '现款销售', 'sales:cash', 'menu', 40, '/sales/cash', 'Money', 1, 1, NOW(), NOW()),
(4101, '新增销售', 'sales:cash:create', 'button', 41, NULL, NULL, 1, 1, NOW(), NOW()),
(4102, '编辑销售', 'sales:cash:edit', 'button', 41, NULL, NULL, 2, 1, NOW(), NOW()),
(4103, '删除销售', 'sales:cash:delete', 'button', 41, NULL, NULL, 3, 1, NOW(), NOW()),
(42, '客户管理', 'sales:customer', 'menu', 40, '/sales/customer', 'UserFilled', 2, 1, NOW(), NOW()),
(4201, '新增客户', 'sales:customer:create', 'button', 42, NULL, NULL, 1, 1, NOW(), NOW()),
(4202, '编辑客户', 'sales:customer:edit', 'button', 42, NULL, NULL, 2, 1, NOW(), NOW()),
(4203, '删除客户', 'sales:customer:delete', 'button', 42, NULL, NULL, 3, 1, NOW(), NOW()),

-- 财务管理
(50, '财务管理', 'finance', 'menu', NULL, '/finance', 'Money', 6, 1, NOW(), NOW()),
(51, '应付账款', 'finance:payable', 'menu', 50, '/finance/payable', 'Document', 1, 1, NOW(), NOW()),
(52, '付款登记', 'finance:payment', 'menu', 50, '/finance/payment', 'Money', 2, 1, NOW(), NOW()),
(5201, '新增付款', 'finance:payment:create', 'button', 52, NULL, NULL, 1, 1, NOW(), NOW()),
(5202, '审核付款', 'finance:payment:audit', 'button', 52, NULL, NULL, 2, 1, NOW(), NOW()),
(53, '发票管理', 'finance:invoice', 'menu', 50, '/finance/invoice', 'Tickets', 3, 1, NOW(), NOW());

-- 超级管理员拥有所有权限
INSERT INTO sys_role_permission (role_id, permission_id)
SELECT 1, id FROM sys_permission;

-- 业务员权限 (接车登记、客户管理的查看和编辑)
INSERT INTO sys_role_permission (role_id, permission_id) VALUES
(2, 0), -- 工作台
(2, 10), (2, 11), (2, 1101), (2, 1102), -- 接车登记
(2, 40), (2, 42), (2, 4201), (2, 4202); -- 客户管理

-- 仓库管理员权限
INSERT INTO sys_role_permission (role_id, permission_id) VALUES
(3, 0), -- 工作台
(3, 20), (3, 21), (3, 2101), (3, 2102), (3, 2103), -- 配件档案
(3, 22), -- 库存管理
(3, 23), (3, 2301), (3, 2302), -- 入库管理
(3, 24), (3, 2401), (3, 2402), -- 出库管理
(3, 25), (3, 2501), (3, 2502); -- 库存盘点

-- 维修技师权限
INSERT INTO sys_role_permission (role_id, permission_id) VALUES
(4, 0), -- 工作台
(4, 10), (4, 12), (4, 1201), (4, 1202), (4, 1203), -- 维修派工
(4, 13), (4, 1301); -- 配件领料

-- 财务权限
INSERT INTO sys_role_permission (role_id, permission_id) VALUES
(5, 0), -- 工作台
(5, 10), (5, 14), (5, 1401), (5, 1402), -- 维修结账
(5, 50), (5, 51), -- 应付账款
(5, 52), (5, 5201), (5, 5202), -- 付款登记
(5, 53); -- 发票管理

-- 默认管理员用户 (密码: admin123)
INSERT INTO sys_user (id, username, password, name, status, "roleId", created_at, updated_at) VALUES
(1, 'admin', '$2a$10$uAshHX7WbO6AwP4mhO1nuurszrH/xSbTtVSKhcrl6pseetfpL.yr.', '管理员', 1, 1, NOW(), NOW());