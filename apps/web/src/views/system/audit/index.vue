<template>
  <div class="audit-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="模块">
          <el-select v-model="searchForm.module" placeholder="全部" clearable style="width: 150px">
            <el-option v-for="m in modules" :key="m.value" :label="m.label" :value="m.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作">
          <el-select v-model="searchForm.action" placeholder="全部" clearable style="width: 120px">
            <el-option v-for="a in actions" :key="a.value" :label="a.label" :value="a.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
          <el-button type="success" :icon="Download" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>审计日志</span>
        </div>
      </template>

      <el-table :data="logList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="userName" label="操作用户" width="120">
          <template #default="{ row }">
            {{ row.userName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="module" label="模块" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ getModuleLabel(row.module) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="action" label="操作" width="80">
          <template #default="{ row }">
            <el-tag :type="getActionType(row.action)" size="small">{{ getActionLabel(row.action) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="targetName" label="目标" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.targetName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="detail" label="详情" min-width="200" show-overflow-tooltip />
        <el-table-column prop="ip" label="IP" width="130" />
        <el-table-column prop="createdAt" label="时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[20, 50, 100, 200]"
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

const API_BASE = 'http://localhost:3001/api/v1'

const loading = ref(false)
const logList = ref<any[]>([])
const dateRange = ref<string[]>([])

const searchForm = reactive({
  module: '',
  action: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const modules = [
  { label: '用户', value: 'user' },
  { label: '角色', value: 'role' },
  { label: '车辆', value: 'car' },
  { label: '维修单', value: 'repair_order' },
  { label: '配件', value: 'material' },
  { label: '客户', value: 'customer' },
  { label: '供应商', value: 'supplier' },
  { label: '员工', value: 'employee' },
  { label: '库存', value: 'stock' },
]

const actions = [
  { label: '创建', value: 'create' },
  { label: '修改', value: 'update' },
  { label: '删除', value: 'delete' },
  { label: '审核', value: 'audit' },
  { label: '导出', value: 'export' },
  { label: '登录', value: 'login' },
]

const getModuleLabel = (module: string) => {
  const m = modules.find(item => item.value === module)
  return m ? m.label : module
}

const getActionLabel = (action: string) => {
  const a = actions.find(item => item.value === action)
  return a ? a.label : action
}

const getActionType = (action: string): 'primary' | 'success' | 'warning' | 'danger' | 'info' | undefined => {
  const types: Record<string, 'primary' | 'success' | 'warning' | 'danger' | 'info'> = {
    create: 'success',
    update: 'warning',
    delete: 'danger',
    audit: 'info',
    login: 'primary',
  }
  return types[action]
}

const formatDate = (date: string) => {
  if (!date) return ''
  return new Date(date).toLocaleString('zh-CN')
}

const fetchData = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const params = new URLSearchParams({
      page: pagination.page.toString(),
      pageSize: pagination.pageSize.toString(),
    })
    if (searchForm.module) params.append('module', searchForm.module)
    if (searchForm.action) params.append('action', searchForm.action)
    if (dateRange.value && dateRange.value.length === 2) {
      params.append('startDate', dateRange.value[0])
      params.append('endDate', dateRange.value[1])
    }

    const res = await fetch(`${API_BASE}/audit/logs?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (data.code === 0) {
      logList.value = data.data.items || []
      pagination.total = data.data.total || 0
    } else {
      ElMessage.error(data.message || '获取日志失败')
    }
  } catch {
    ElMessage.error('获取日志失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.module = ''
  searchForm.action = ''
  dateRange.value = []
  fetchData()
}

const handleExport = () => {
  const token = localStorage.getItem('token')
  const params = new URLSearchParams()
  if (searchForm.module) params.append('module', searchForm.module)
  if (searchForm.action) params.append('action', searchForm.action)
  if (dateRange.value && dateRange.value.length === 2) {
    params.append('startDate', dateRange.value[0])
    params.append('endDate', dateRange.value[1])
  }
  
  window.open(`${API_BASE}/export/audit-logs?${params}&token=${token}`, '_blank')
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.audit-page {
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