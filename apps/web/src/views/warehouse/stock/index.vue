<template>
  <div class="stock-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="配件编码">
          <el-input v-model="searchForm.partCode" placeholder="配件编码" clearable style="width: 160px" />
        </el-form-item>
        <el-form-item label="配件名称">
          <el-input v-model="searchForm.name" placeholder="配件名称/拼音" clearable style="width: 160px" />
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
          <span>库存列表</span>
          <div class="header-actions">
            <el-button type="success" :icon="Download" @click="handleExport">导出Excel</el-button>
          </div>
        </div>
      </template>

      <el-table :data="stockList" v-loading="loading" stripe show-summary :summary-method="getSummaryRow" style="width: 100%">
        <el-table-column prop="Part_code" label="配件编码" width="120" fixed />
        <el-table-column prop="Descript" label="配件名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="Model" label="规格" width="100" show-overflow-tooltip>
          <template #default="{ row }">{{ row.Model || '-' }}</template>
        </el-table-column>
        <el-table-column prop="Dw" label="单位" width="70" />
        <el-table-column label="库存数量" width="100">
          <template #default="{ row }">
            <el-tag :type="Number(row.Quantity || 0) < 10 ? 'danger' : Number(row.Quantity || 0) < 50 ? 'warning' : 'success'">
              {{ row.Quantity || 0 }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="进价" width="100">
          <template #default="{ row }">¥{{ Number(row.Buy_price || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="售价" width="100">
          <template #default="{ row }">¥{{ Number(row.Sell_price || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="库存金额" width="120">
          <template #default="{ row }">
            <span class="stock-money">¥{{ ((Number(row.Quantity) || 0) * (Number(row.Buy_price) || 0)).toFixed(2) }}</span>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Download } from '@element-plus/icons-vue'
import { stockApi } from '@/api'

const loading = ref(false)
const stockList = ref<any[]>([])

const searchForm = reactive({
  partCode: '',
  name: '',
})

const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await stockApi.getList({
      partCode: searchForm.partCode || undefined,
      name: searchForm.name || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    stockList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    ElMessage.error('获取库存列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.partCode = ''
  searchForm.name = ''
  fetchData()
}

const handleExport = async () => {
  try {
    const params = new URLSearchParams()
    if (searchForm.partCode) params.append('partCode', searchForm.partCode)
    if (searchForm.name) params.append('name', searchForm.name)
    
    const token = localStorage.getItem('token')
    const response = await fetch(`/api/v1/stock/export?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    
    if (!response.ok) throw new Error('导出失败')
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `库存列表_${new Date().toLocaleDateString()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const getSummaryRow = ({ columns, data }: { columns: any[]; data: any[] }) => {
  const sums: string[] = []
  columns.forEach((_, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    if (index === 4) {
      const total = data.reduce((sum, row) => sum + (Number(row.Quantity) || 0), 0)
      sums[index] = String(total)
      return
    }
    if (index === 7) {
      const total = data.reduce((sum, row) => sum + (Number(row.Quantity) || 0) * (Number(row.Buy_price) || 0), 0)
      sums[index] = `¥${total.toFixed(2)}`
      return
    }
    sums[index] = ''
  })
  return sums
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.stock-page {
  .search-card {
    margin-bottom: 16px;
  }
  
  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      .header-actions {
        display: flex;
        gap: 8px;
      }
    }
  }
  
  .pagination-wrapper {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
  }
  
  .stock-money {
    font-weight: 600;
    color: #409eff;
  }
}
</style>