<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <!-- 统计卡片 -->
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background: #409eff">
            <el-icon :size="24"><Document /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.todayOrders }}</div>
            <div class="stat-label">今日接车</div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background: #67c23a">
            <el-icon :size="24"><Tools /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.inProgress }}</div>
            <div class="stat-label">在修车辆</div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background: #e6a23c">
            <el-icon :size="24"><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.completed }}</div>
            <div class="stat-label">今日完工</div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background: #f56c6c">
            <el-icon :size="24"><Money /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">¥{{ stats.todayIncome }}</div>
            <div class="stat-label">今日收入</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mt-20">
      <!-- 待处理工单 -->
      <el-col :xs="24" :md="12">
        <el-card>
          <template #header>
            <span class="card-title">待处理工单</span>
          </template>
          <el-table :data="pendingOrders" style="width: 100%">
            <el-table-column prop="OrderNo" label="工单号" width="120" />
            <el-table-column prop="plateNumber" label="车牌号" width="100" />
            <el-table-column prop="carModel" label="车型" />
            <el-table-column prop="DateIn" label="进厂时间" width="160" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <!-- 库存预警 -->
      <el-col :xs="24" :md="12">
        <el-card>
          <template #header>
            <span class="card-title">库存预警</span>
          </template>
          <el-table :data="lowStockMaterials" style="width: 100%">
            <el-table-column prop="PartCode" label="配件编码" width="100" />
            <el-table-column prop="Descript" label="配件名称" />
            <el-table-column prop="Quantity" label="当前库存" width="80">
              <template #default="{ row }">
                <el-tag type="danger">{{ row.Quantity }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="minStock" label="最低库存" width="80" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mt-20">
      <!-- 最近维修记录 -->
      <el-col :span="24">
        <el-card>
          <template #header>
            <span class="card-title">最近维修记录</span>
          </template>
          <el-table :data="recentOrders" style="width: 100%">
            <el-table-column prop="OrderNo" label="工单号" width="120" />
            <el-table-column prop="plateNumber" label="车牌号" width="100" />
            <el-table-column prop="carModel" label="车型" />
            <el-table-column prop="ManSend" label="送修人" width="100" />
            <el-table-column prop="TelSend" label="送修人电话" width="120" />
            <el-table-column prop="DateIn" label="进厂时间" width="160" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="{ row }">
                <el-button type="primary" link @click="handleView(row)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 统计数据
const stats = ref({
  todayOrders: 12,
  inProgress: 8,
  completed: 5,
  todayIncome: '15,680',
})

// 待处理工单
const pendingOrders = ref([
  { OrderNo: '26032101', plateNumber: '京A12345', carModel: '大众朗逸', DateIn: '2026-03-21 10:30', status: '维修中' },
  { OrderNo: '26032102', plateNumber: '京B67890', carModel: '丰田卡罗拉', DateIn: '2026-03-21 11:15', status: '等待配件' },
  { OrderNo: '26032103', plateNumber: '京C11111', carModel: '本田雅阁', DateIn: '2026-03-21 09:00', status: '待派工' },
])

// 库存预警
const lowStockMaterials = ref([
  { PartCode: 'P001', Descript: '机油5W-30', Quantity: 2, minStock: 10 },
  { PartCode: 'P002', Descript: '刹车片前轮', Quantity: 5, minStock: 15 },
  { PartCode: 'P003', Descript: '空调滤芯', Quantity: 3, minStock: 12 },
])

// 最近维修记录
const recentOrders = ref([
  { OrderNo: '26032101', plateNumber: '京A12345', carModel: '大众朗逸', ManSend: '张三', TelSend: '138****1234', DateIn: '2026-03-21 10:30', status: '维修中' },
  { OrderNo: '26032102', plateNumber: '京B67890', carModel: '丰田卡罗拉', ManSend: '李四', TelSend: '139****5678', DateIn: '2026-03-21 11:15', status: '等待配件' },
  { OrderNo: '26032103', plateNumber: '京C11111', carModel: '本田雅阁', ManSend: '王五', TelSend: '137****9012', DateIn: '2026-03-21 09:00', status: '已完工' },
])

const getStatusType = (status: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const map: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    '待派工': 'info',
    '维修中': 'warning',
    '等待配件': 'danger',
    '已完工': 'success',
    '已结账': 'primary',
  }
  return map[status] || 'primary'
}

const handleView = (row: any) => {
  router.push(`/repair/order/${row.OrderNo}`)
}

onMounted(() => {
  // TODO: 加载数据
})
</script>

<style lang="scss" scoped>
.dashboard {
  .stat-card {
    display: flex;
    align-items: center;
    padding: 20px;

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
    }

    .stat-info {
      margin-left: 16px;

      .stat-value {
        font-size: 24px;
        font-weight: 600;
        color: #303133;
      }

      .stat-label {
        font-size: 14px;
        color: #909399;
        margin-top: 4px;
      }
    }
  }

  .card-title {
    font-size: 16px;
    font-weight: 500;
  }
}
</style>