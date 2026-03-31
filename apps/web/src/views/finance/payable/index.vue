<template>
  <div class="payable-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="供应商">
          <el-select v-model="searchForm.supplierId" placeholder="全部" clearable filterable style="width: 200px">
            <el-option v-for="s in supplierList" :key="s.id" :label="s.Supplier" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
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
          <span>应付账款列表</span>
        </div>
      </template>

      <el-table :data="payableList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="supplierCode" label="供应商编码" width="120" />
        <el-table-column prop="supplierName" label="供应商名称" min-width="150" />
        <el-table-column prop="contact" label="联系人" width="100" />
        <el-table-column prop="phone" label="联系电话" width="120" />
        <el-table-column label="预收款" width="120" align="right">
          <template #default="{ row }">
            {{ row.preSMoney ? row.preSMoney.toFixed(2) : '0.00' }}
          </template>
        </el-table-column>
        <el-table-column label="预付款" width="120" align="right">
          <template #default="{ row }">
            {{ row.preFMoney ? row.preFMoney.toFixed(2) : '0.00' }}
          </template>
        </el-table-column>
        <el-table-column label="应付金额" width="130" align="right">
          <template #default="{ row }">
            <span style="color: #E6A23C; font-weight: bold;">¥{{ row.totalPayable.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="已付金额" width="130" align="right">
          <template #default="{ row }">
            <span style="color: #67C23A; font-weight: bold;">¥{{ row.totalPaid.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="未付金额" width="130" align="right">
          <template #default="{ row }">
            <span :style="{ color: row.unpaid > 0 ? '#F56C6C' : '#67C23A', fontWeight: 'bold' }">
              ¥{{ row.unpaid.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">详情</el-button>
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

    <el-dialog v-model="detailVisible" title="应付账款详情" width="900px" destroy-on-close>
      <el-descriptions :column="3" border v-if="currentDetail">
        <el-descriptions-item label="供应商名称">{{ currentDetail.supplier?.name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="供应商编码">{{ currentDetail.supplier?.code || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ currentDetail.supplier?.contact || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentDetail.supplier?.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">{{ currentDetail.supplier?.address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="预收款">¥{{ (currentDetail.supplier?.preSMoney || 0).toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="预付款">¥{{ (currentDetail.supplier?.preFMoney || 0).toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="应付金额">
          <span style="color: #E6A23C; font-weight: bold;">¥{{ (currentDetail.summary?.totalPayable || 0).toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="已付金额">
          <span style="color: #67C23A; font-weight: bold;">¥{{ (currentDetail.summary?.totalPaid || 0).toFixed(2) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="未付金额">
          <span :style="{ color: currentDetail.summary?.unpaid > 0 ? '#F56C6C' : '#67C23A', fontWeight: 'bold' }">
            ¥{{ (currentDetail.summary?.unpaid || 0).toFixed(2) }}
          </span>
        </el-descriptions-item>
      </el-descriptions>

      <el-tabs v-model="activeTab" style="margin-top: 20px;">
        <el-tab-pane label="入库记录" name="inbound">
          <el-table :data="currentDetail?.inboundRecords || []" stripe max-height="300">
            <el-table-column prop="sendNo" label="入库单号" width="150" />
            <el-table-column prop="sendDate" label="入库日期" width="120">
              <template #default="{ row }">
                {{ row.sendDate ? row.sendDate.slice(0, 10) : '-' }}
              </template>
            </el-table-column>
            <el-table-column label="金额" width="150" align="right">
              <template #default="{ row }">
                ¥{{ row.totalAmount.toFixed(2) }}
              </template>
            </el-table-column>
          </el-table>
          <div v-if="!currentDetail?.inboundRecords?.length" style="text-align: center; padding: 20px; color: #909399;">
            暂无入库记录
          </div>
        </el-tab-pane>
        <el-tab-pane label="付款记录" name="payment">
          <el-table :data="currentDetail?.paymentRecords || []" stripe max-height="300">
            <el-table-column prop="payNo" label="付款单号" width="150" />
            <el-table-column prop="payDate" label="付款日期" width="120">
              <template #default="{ row }">
                {{ row.payDate ? row.payDate.slice(0, 10) : '-' }}
              </template>
            </el-table-column>
            <el-table-column label="付款金额" width="120" align="right">
              <template #default="{ row }">
                ¥{{ (row.moneyPay || 0).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column label="现金金额" width="120" align="right">
              <template #default="{ row }">
                ¥{{ (row.moneyCash || 0).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="payMethod" label="付款方式" width="100" />
            <el-table-column prop="operator" label="操作员" width="100" />
            <el-table-column prop="remark" label="备注" show-overflow-tooltip />
          </el-table>
          <div v-if="!currentDetail?.paymentRecords?.length" style="text-align: center; padding: 20px; color: #909399;">
            暂无付款记录
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import { financeApi, supplierApi } from '@/api'

const loading = ref(false)
const detailVisible = ref(false)
const activeTab = ref('inbound')

const searchForm = reactive({
  supplierId: null as number | null,
})

const dateRange = ref<[string, string] | null>(null)

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const payableList = ref<any[]>([])
const supplierList = ref<any[]>([])
const currentDetail = ref<any>(null)

const fetchSuppliers = async () => {
  try {
    const res = await supplierApi.getList({ pageSize: 1000 })
    supplierList.value = (res as any).items || []
  } catch (error) {
    console.error('Failed to fetch suppliers:', error)
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
    }
    if (searchForm.supplierId) params.supplierId = searchForm.supplierId
    if (dateRange.value && dateRange.value[0]) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }

    const res = await financeApi.getPayableList(params)
    payableList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    console.error('Failed to fetch payable list:', error)
    ElMessage.error('获取应付账款列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.supplierId = null
  dateRange.value = null
  fetchData()
}

const handleView = async (row: any) => {
  try {
    const params: any = {}
    if (dateRange.value && dateRange.value[0]) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    const res = await financeApi.getPayableDetail(row.supplierId, params)
    currentDetail.value = res
    activeTab.value = 'inbound'
    detailVisible.value = true
  } catch (error) {
    console.error('Failed to fetch payable detail:', error)
    ElMessage.error('获取详情失败')
  }
}

onMounted(() => {
  fetchSuppliers()
  fetchData()
})
</script>

<style lang="scss" scoped>
.payable-page {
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
}
</style>