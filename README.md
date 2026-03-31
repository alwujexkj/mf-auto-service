# 美孚汽修系统 - Web重构版

> 汽车4S店售后服务管理系统

## 技术栈

| 分类 | 技术 |
|------|------|
| 前端 | Vue 3 + TypeScript + Vite + Element Plus |
| 后端 | Node.js + Express + TypeScript + Prisma |
| 数据库 | PostgreSQL 15+ |
| 认证 | JWT |
| 部署 | Docker + Nginx |

## 项目结构

```
mf-auto-service/
├── apps/
│   ├── web/                    # Vue 3 前端
│   │   ├── src/
│   │   │   ├── api/           # API接口
│   │   │   ├── views/        # 页面组件
│   │   │   ├── router/       # 路由配置
│   │   │   ├── stores/       # Pinia状态
│   │   │   ├── styles/       # 样式文件
│   │   │   └── utils/        # 工具函数
│   │   ├── package.json
│   │   └── vite.config.ts
│   │
│   └── server/                 # Node.js 后端
│       ├── src/
│       │   ├── routes/       # 路由
│       │   ├── middleware/    # 中间件
│       │   └── lib/           # 工具库
│       ├── prisma/
│       │   └── schema.prisma  # 数据模型
│       ├── package.json
│       └── tsconfig.json
│
├── packages/
│   └── types/                  # 共享类型
│
├── docker-compose.yml
└── package.json
```

## 快速开始

### 环境要求

- Node.js 18+
- pnpm 8+
- PostgreSQL 15+
- Docker (可选)

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

```bash
# 同时启动前端和后端
pnpm dev

# 或分别启动
pnpm dev:web    # 前端 :3000
pnpm dev:server # 后端 :3001
```

### 数据库配置

1. 复制环境变量：
```bash
cp apps/server/.env.example apps/server/.env
```

2. 修改 `apps/server/.env`：
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mf_auto_service?schema=public"
JWT_SECRET="your-secret-key"
```

3. 初始化数据库：
```bash
cd apps/server
pnpm prisma generate
pnpm prisma db push
```

### Docker 部署

```bash
docker-compose up -d
```

## 功能模块

### 已实现

- [x] 用户登录/认证
- [x] 工作台仪表盘
- [x] 接车登记
- [x] 配件管理
- [x] 基础布局

### 进行中

- [ ] 维修派工
- [ ] 配件领料
- [ ] 维修结账
- [ ] 库存管理

### 待开发

- [ ] 采购管理
- [ ] 销售管理
- [ ] 财务管理
- [ ] 报表系统

## API 文档

### 认证

```
POST /api/v1/auth/login     # 登录
POST /api/v1/auth/logout    # 登出
GET  /api/v1/auth/profile   # 获取用户信息
```

### 车辆

```
GET    /api/v1/cars         # 获取车辆列表
GET    /api/v1/cars/:id     # 获取车辆详情
POST   /api/v1/cars         # 创建车辆
PUT    /api/v1/cars/:id     # 更新车辆
DELETE /api/v1/cars/:id     # 删除车辆
```

### 维修工单

```
GET    /api/v1/repair-orders           # 获取工单列表
GET    /api/v1/repair-orders/:id       # 获取工单详情
POST   /api/v1/repair-orders           # 创建工单
PUT    /api/v1/repair-orders/:id       # 更新工单
DELETE /api/v1/repair-orders/:id       # 删除工单
GET    /api/v1/repair-orders/:id/items  # 获取工单项目
POST   /api/v1/repair-orders/:id/items # 添加工单项目
```

### 配件

```
GET    /api/v1/materials         # 获取配件列表
GET    /api/v1/materials/:id     # 获取配件详情
POST   /api/v1/materials         # 创建配件
PUT    /api/v1/materials/:id     # 更新配件
DELETE /api/v1/materials/:id     # 删除配件
```

## 开发指南

### 代码规范

- 使用 ESLint + Prettier
- 所有的 API 返回格式统一
- 组件使用 `<script setup>` 语法
- 使用 TypeScript 严格模式

### Git 提交规范

```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式
refactor: 重构
test: 测试
chore: 构建/工具变动
```

## 相关文档

- [数据库分析](../docs/DATABASE_ANALYSIS.md)
- [数据库表结构](../docs/DATABASE_TABLES.md)
- [项目规划](../docs/PROJECT_PLAN.md)
- [界面原型](../docs/UI_PROTOTYPE.md)

## 许可证

MIT