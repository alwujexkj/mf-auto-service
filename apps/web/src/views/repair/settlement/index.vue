<template>
  <div class="repair-settlement">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="工单号">
          <el-input v-model="searchForm.orderNo" placeholder="请输入工单号" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="车牌号">
          <el-input v-model="searchForm.carNo" placeholder="请输入车牌号" clearable style="width: 140px" />
        </el-form-item>
        <el-form-item label="客户">
          <el-input v-model="searchForm.customer" placeholder="送修人/联系人" clearable style="width: 140px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>待结账工单列表</span>
        </div>
      </template>

      <el-table :data="orderList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="OrderNo" label="工单号" width="130" fixed />
        <el-table-column label="车牌号" width="100">
          <template #default="{ row }">
            {{ row.carInfo?.CarNo || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="送修人" width="100">
          <template #default="{ row }">
            {{ row.Man_send || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="联系电话" width="120">
          <template #default="{ row }">
            {{ row.Tel_send || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="维修类型" width="80">
          <template #default="{ row }">
            <el-tag :type="getRepairTypeTag(row.Carrepair_type)">{{ row.Carrepair_type || '-' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="进厂日期" width="100">
          <template #default="{ row }">
            {{ row.Date_in || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row)">
              {{ getStatusText(row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="金额" width="100" align="right">
          <template #default="{ row }">
            <span class="amount">¥{{ calculateTotal(row).toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="Salor" label="业务员" width="80" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleSettle(row)">结账</el-button>
            <el-button type="primary" link size="small" @click="handlePrint(row)">打印</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog v-model="settleDialogVisible" title="维修结账" width="800px" destroy-on-close>
      <el-descriptions :column="2" border class="order-info">
        <el-descriptions-item label="工单号">{{ currentOrder?.OrderNo }}</el-descriptions-item>
        <el-descriptions-item label="维修类型">{{ currentOrder?.Carrepair_type || '-' }}</el-descriptions-item>
        <el-descriptions-item label="车牌号">{{ currentOrder?.carInfo?.CarNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="车型">{{ currentOrder?.carInfo?.Model || '-' }}</el-descriptions-item>
        <el-descriptions-item label="送修人">{{ currentOrder?.Man_send || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentOrder?.Tel_send || '-' }}</el-descriptions-item>
        <el-descriptions-item label="进厂日期">{{ currentOrder?.Date_in || '-' }}</el-descriptions-item>
        <el-descriptions-item label="业务员">{{ currentOrder?.Salor || '-' }}</el-descriptions-item>
        <el-descriptions-item label="故障描述" :span="2">{{ currentOrder?.Bz_repair || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-tabs v-model="activeTab" class="detail-tabs">
        <el-tab-pane label="配件费用" name="parts">
          <el-table :data="partsList" stripe size="small" max-height="200">
            <el-table-column prop="CargoName" label="配件名称" min-width="150" />
            <el-table-column prop="PriceSell" label="单价" width="100" align="right">
              <template #default="{ row }">
                ¥{{ (row.PriceSell || 0).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="Zk" label="折扣(%)" width="90" align="center" />
            <el-table-column prop="Quantity" label="数量" width="80" align="center" />
            <el-table-column label="金额" width="100" align="right">
              <template #default="{ row }">
                ¥{{ ((row.PriceSell || 0) * (row.Quantity || 0) * (row.Zk || 100) / 100).toFixed(2) }}
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="工时费用" name="labor">
          <el-table :data="laborList" stripe size="small" max-height="200">
            <el-table-column prop="Descript" label="维修项目" min-width="150" />
            <el-table-column prop="Price" label="单价" width="100" align="right">
              <template #default="{ row }">
                ¥{{ (row.Price || 0).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="Quantity" label="数量" width="80" align="center" />
            <el-table-column label="金额" width="100" align="right">
              <template #default="{ row }">
                ¥{{ ((row.Price || 0) * (row.Quantity || 0)).toFixed(2) }}
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>

      <div class="amount-summary">
        <div class="summary-row">
          <span>配件费用：</span>
          <span class="amount">¥{{ partsTotal.toFixed(2) }}</span>
        </div>
        <div class="summary-row">
          <span>工时费用：</span>
          <span class="amount">¥{{ laborTotal.toFixed(2) }}</span>
        </div>
        <div class="summary-row total">
          <span>合计金额：</span>
          <span class="amount">¥{{ (partsTotal + laborTotal).toFixed(2) }}</span>
        </div>
      </div>

      <template #footer>
        <el-button @click="settleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmSettle">确认结账</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="printDialogVisible" title="结算单打印" width="800px" destroy-on-close>
      <div class="print-content" ref="printContent">
        <div class="print-header">
          <h2>维修结算单</h2>
        </div>
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="工单号">{{ currentOrder?.OrderNo }}</el-descriptions-item>
          <el-descriptions-item label="日期">{{ currentOrder?.Date_in || '-' }}</el-descriptions-item>
          <el-descriptions-item label="车牌号">{{ currentOrder?.carInfo?.CarNo || '-' }}</el-descriptions-item>
          <el-descriptions-item label="车型">{{ currentOrder?.carInfo?.Model || '-' }}</el-descriptions-item>
          <el-descriptions-item label="客户">{{ currentOrder?.Man_send || '-' }}</el-descriptions-item>
          <el-descriptions-item label="电话">{{ currentOrder?.Tel_send || '-' }}</el-descriptions-item>
          <el-descriptions-item label="维修类型">{{ currentOrder?.Carrepair_type || '-' }}</el-descriptions-item>
          <el-descriptions-item label="业务员">{{ currentOrder?.Salor || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div class="print-section">
          <h4>配件费用</h4>
          <table class="print-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>配件名称</th>
                <th>单价</th>
                <th>折扣(%)</th>
                <th>数量</th>
                <th>金额</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in partsList" :key="item.N">
                <td>{{ index + 1 }}</td>
                <td>{{ item.CargoName || '-' }}</td>
                <td>¥{{ (item.PriceSell || 0).toFixed(2) }}</td>
                <td>{{ item.Zk || 100 }}</td>
                <td>{{ item.Quantity || 0 }}</td>
                <td>¥{{ ((item.PriceSell || 0) * (item.Quantity || 0) * (item.Zk || 100) / 100).toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="print-section">
          <h4>工时费用</h4>
          <table class="print-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>维修项目</th>
                <th>单价</th>
                <th>数量</th>
                <th>金额</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in laborList" :key="item.N">
                <td>{{ index + 1 }}</td>
                <td>{{ item.Descript || '-' }}</td>
                <td>¥{{ (item.Price || 0).toFixed(2) }}</td>
                <td>{{ item.Quantity || 0 }}</td>
                <td>¥{{ ((item.Price || 0) * (item.Quantity || 0)).toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="print-summary">
          <div class="summary-item">
            <span>配件费用：¥{{ partsTotal.toFixed(2) }}</span>
          </div>
          <div class="summary-item">
            <span>工时费用：¥{{ laborTotal.toFixed(2) }}</span>
          </div>
          <div class="summary-item total">
            <span>合计金额：¥{{ (partsTotal + laborTotal).toFixed(2) }}</span>
          </div>
        </div>

        <div class="print-footer">
          <div class="footer-item">
            <span>客户签字：________________</span>
          </div>
          <div class="footer-item">
            <span>日期：{{ new Date().toLocaleDateString() }}</span>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="printDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleDoPrint">打印</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import { repairOrderApi } from '@/api'

interface OrderItem {
  N: number
  OrderNo: string
  Car_inf_N?: number
  carInfo?: { N: number; CarNo?: string; Model?: string }
  Man_send?: string
  Tel_send?: string
  Carrepair_type?: string
  Date_in?: string
  Salor?: string
  Bz_repair?: string
  Flage_pass?: number
  Flage_finish?: number
  items?: OrderContentItem[]
}

interface OrderContentItem {
  N: number
  OrderNo?: string
  CargoInfN?: number
  CargoName?: string
  PriceSell?: number
  Zk?: number
  Quantity?: number
  Descript?: string
  Price?: number
}

const loading = ref(false)
const settleDialogVisible = ref(false)
const printDialogVisible = ref(false)
const activeTab = ref('parts')
const orderList = ref<OrderItem[]>([])
const currentOrder = ref<OrderItem | null>(null)
const partsList = ref<OrderContentItem[]>([])
const laborList = ref<OrderContentItem[]>([])

const searchForm = reactive({
  orderNo: '',
  carNo: '',
  customer: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const getRepairTypeTag = (type: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const map: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = { 
    '保养': 'success', 
    '维修': 'warning', 
    '事故': 'danger', 
    '检测': 'info' 
  }
  return map[type] || 'info'
}

const getStatusTag = (row: OrderItem) => {
  if (row.Flage_finish) return 'success'
  if (row.Flage_pass) return 'warning'
  return 'info'
}

const getStatusText = (row: OrderItem) => {
  if (row.Flage_finish) return '已完工'
  if (row.Flage_pass) return '已派工'
  return '待派工'
}

const calculateTotal = (row: OrderItem) => {
  const items = row.items || []
  const parts = items.filter(item => item.CargoInfN)
  const labor = items.filter(item => !item.CargoInfN && item.Descript)
  
  const partsTotal = parts.reduce((sum, item) => {
    return sum + (item.PriceSell || 0) * (item.Quantity || 0) * (item.Zk || 100) / 100
  }, 0)
  
  const laborTotal = labor.reduce((sum, item) => {
    return sum + (item.Price || 0) * (item.Quantity || 0)
  }, 0)
  
  return partsTotal + laborTotal
}

const partsTotal = computed(() => {
  return partsList.value.reduce((sum, item) => {
    return sum + (item.PriceSell || 0) * (item.Quantity || 0) * (item.Zk || 100) / 100
  }, 0)
})

const laborTotal = computed(() => {
  return laborList.value.reduce((sum, item) => {
    return sum + (item.Price || 0) * (item.Quantity || 0)
  }, 0)
})

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.carNo = ''
  searchForm.customer = ''
  fetchData()
}

const fetchData = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      finished: true,
    }
    if (searchForm.orderNo) params.orderNo = searchForm.orderNo
    if (searchForm.carNo) params.carNo = searchForm.carNo
    if (searchForm.customer) params.customer = searchForm.customer
    
    const res = await repairOrderApi.getList(params)
    orderList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    console.error('Failed to fetch repair orders:', error)
    ElMessage.error('获取工单列表失败')
  } finally {
    loading.value = false
  }
}

const fetchOrderDetails = async (orderId: number) => {
  try {
    const res = await repairOrderApi.getItems(orderId)
    const items = res as OrderContentItem[]
    partsList.value = items.filter(item => item.CargoInfN)
    laborList.value = items.filter(item => !item.CargoInfN && item.Descript)
  } catch (error) {
    console.error('Failed to fetch order items:', error)
    ElMessage.error('获取工单明细失败')
  }
}

const handleSettle = async (row: OrderItem) => {
  currentOrder.value = row
  await fetchOrderDetails(row.N)
  settleDialogVisible.value = true
}

const handlePrint = async (row: OrderItem) => {
  currentOrder.value = row
  await fetchOrderDetails(row.N)
  printDialogVisible.value = true
}

const handleConfirmSettle = async () => {
  try {
    await ElMessageBox.confirm('确认结账？结账后工单将标记为已完成。', '确认结账', { type: 'warning' })
    await repairOrderApi.update(currentOrder.value!.N, { Status: '已结账' })
    ElMessage.success('结账成功')
    settleDialogVisible.value = false
    fetchData()
  } catch {
    // Cancelled
  }
}

const handleDoPrint = () => {
  window.print()
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.repair-settlement {
  .search-card {
    margin-bottom: 16px;
  }
  
  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
  
  .pagination-wrapper {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
  }
  
  .amount {
    color: #f56c6c;
    font-weight: 600;
  }
  
  .order-info {
    margin-bottom: 16px;
  }
  
  .detail-tabs {
    margin-bottom: 16px;
  }
  
  .amount-summary {
    background: #f5f7fa;
    padding: 16px;
    border-radius: 4px;
    
    .summary-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      
      &.total {
        border-top: 1px solid #dcdfe6;
        font-weight: 600;
        font-size: 16px;
        
        .amount {
          font-size: 18px;
        }
      }
    }
  }
}

.print-content {
  .print-header {
    text-align: center;
    margin-bottom: 20px;
    
    h2 {
      margin: 0;
      padding-bottom: 10px;
      border-bottom: 2px solid #333;
    }
  }
  
  .print-section {
    margin: 16px 0;
    
    h4 {
      margin: 0 0 8px 0;
      padding: 4px 8px;
      background: #f5f7fa;
    }
  }
  
  .print-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 12px;
    
    th, td {
      border: 1px solid #dcdfe6;
      padding: 8px;
      text-align: center;
    }
    
    th {
      background: #f5f7fa;
    }
  }
  
  .print-summary {
    text-align: right;
    padding: 12px;
    background: #f5f7fa;
    border-radius: 4px;
    
    .summary-item {
      padding: 4px 0;
      
      &.total {
        font-weight: 600;
        font-size: 16px;
        border-top: 1px solid #dcdfe6;
        margin-top: 8px;
        padding-top: 12px;
      }
    }
  }
  
  .print-footer {
    margin-top: 30px;
    display: flex;
    justify-content: space-between;
    
    .footer-item {
      padding: 8px 0;
    }
  }
}

@media print {
  .print-content {
    padding: 20px;
  }
}
</style>