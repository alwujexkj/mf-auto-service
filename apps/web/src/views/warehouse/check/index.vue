<template>
  <div class="check-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="盘点单号">
          <el-input v-model="searchForm.keyword" placeholder="请输入盘点单号" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="盘点日期">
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
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>盘点单列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">新增盘点</el-button>
          </div>
        </div>
      </template>

      <el-table :data="checkList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="PdNo" label="盘点单号" width="160" />
        <el-table-column prop="PdDate" label="盘点日期" width="120" />
        <el-table-column prop="storageName" label="仓库" width="120">
          <template #default="{ row }">
            {{ row.storageName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="Operator" label="操作员" width="100" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.Flage_pass ? 'success' : 'warning'">
              {{ row.Flage_pass ? '已审核' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="Bz" label="备注" min-width="150" show-overflow-tooltip />
        <el-table-column prop="Date_pass" label="审核时间" width="120">
          <template #default="{ row }">
            {{ row.Date_pass || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)" v-if="!row.Flage_pass">编辑</el-button>
            <el-button type="success" link size="small" @click="handlePass(row)" v-if="!row.Flage_pass">审核</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)" v-if="!row.Flage_pass">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑盘点单' : '新增盘点单'" width="550px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="盘点单号" prop="pdNo">
          <el-input v-model="form.pdNo" placeholder="系统自动生成" :disabled="true" />
        </el-form-item>
        <el-form-item label="盘点日期" prop="pdDate">
          <el-date-picker
            v-model="form.pdDate"
            type="date"
            placeholder="选择盘点日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="仓库" prop="storageId">
          <el-select v-model="form.storageId" placeholder="请选择仓库" style="width: 100%">
            <el-option v-for="item in storageList" :key="item.id" :label="item.Storage" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作员" prop="operator">
          <el-input v-model="form.operator" placeholder="请输入操作员" />
        </el-form-item>
        <el-form-item label="备注" prop="bz">
          <el-input v-model="form.bz" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="盘点单详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="盘点单号">{{ currentCheck?.PdNo }}</el-descriptions-item>
        <el-descriptions-item label="盘点日期">{{ currentCheck?.PdDate }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ currentCheck?.storageName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作员">{{ currentCheck?.Operator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentCheck?.Flage_pass ? 'success' : 'warning'">
            {{ currentCheck?.Flage_pass ? '已审核' : '待审核' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核人">{{ currentCheck?.Operator_pass || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ currentCheck?.Date_pass || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ currentCheck?.Bz || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">盘点明细</el-divider>
      <el-empty description="暂无盘点明细数据" :image-size="80" />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

const API_BASE = 'http://localhost:3001/api/v1'

const loading = ref(false)
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const editId = ref<number | null>(null)
const formRef = ref<FormInstance>()
const currentCheck = ref<any>(null)
const dateRange = ref<string[]>([])

const searchForm = reactive({ keyword: '' })
const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
const checkList = ref<any[]>([])
const storageList = ref<any[]>([])

const form = reactive({
  pdNo: '',
  pdDate: new Date().toISOString().slice(0, 10),
  storageId: null as number | null,
  operator: '',
  bz: '',
})

const rules: FormRules = {
  pdDate: [{ required: true, message: '请选择盘点日期', trigger: 'blur' }],
}

const fetchData = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const params = new URLSearchParams()
    if (searchForm.keyword) params.append('keyword', searchForm.keyword)
    if (dateRange.value && dateRange.value[0]) params.append('startDate', dateRange.value[0])
    if (dateRange.value && dateRange.value[1]) params.append('endDate', dateRange.value[1])
    params.append('page', String(pagination.page))
    params.append('pageSize', String(pagination.pageSize))

    const res = await fetch(`${API_BASE}/check?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (data.code === 0) {
      checkList.value = data.data.items || []
      pagination.total = data.data.total || 0
    } else {
      ElMessage.error(data.message || '获取盘点单列表失败')
    }
  } catch {
    ElMessage.error('获取盘点单列表失败')
  } finally {
    loading.value = false
  }
}

const fetchStorages = async () => {
  try {
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_BASE}/check/storages/list`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (data.code === 0) {
      storageList.value = data.data || []
    }
  } catch {
    console.error('Failed to fetch storages')
  }
}

const handleSearch = () => { pagination.page = 1; fetchData() }
const handleReset = () => {
  searchForm.keyword = ''
  dateRange.value = []
  fetchData()
}

const handleAdd = () => {
  editId.value = null
  Object.assign(form, {
    pdNo: '',
    pdDate: new Date().toISOString().slice(0, 10),
    storageId: null,
    operator: '',
    bz: '',
  })
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  editId.value = row.id
  Object.assign(form, {
    pdNo: row.PdNo,
    pdDate: row.PdDate,
    storageId: row.Storage_inf_N,
    operator: row.Operator || '',
    bz: row.Bz || '',
  })
  dialogVisible.value = true
}

const handleView = (row: any) => {
  currentCheck.value = row
  detailDialogVisible.value = true
}

const handlePass = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要审核盘点单"${row.PdNo}"吗?`, '确认审核', { type: 'warning' })
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_BASE}/check/${row.id}/pass`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ operator: '管理员' }),
    })
    const data = await res.json()
    if (data.code === 0) {
      ElMessage.success('审核成功')
      fetchData()
    } else {
      ElMessage.error(data.message || '审核失败')
    }
  } catch {}
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除盘点单"${row.PdNo}"吗?`, '警告', { type: 'warning' })
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_BASE}/check/${row.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (data.code === 0) {
      ElMessage.success('删除成功')
      fetchData()
    } else {
      ElMessage.error(data.message || '删除失败')
    }
  } catch {}
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return

  try {
    const token = localStorage.getItem('token')
    const url = editId.value ? `${API_BASE}/check/${editId.value}` : `${API_BASE}/check`
    const method = editId.value ? 'PUT' : 'POST'

    const body = {
      pdDate: form.pdDate,
      storageId: form.storageId,
      operator: form.operator,
      bz: form.bz,
    }

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    })

    const data = await res.json()
    if (data.code === 0) {
      ElMessage.success(editId.value ? '修改成功' : '创建成功')
      dialogVisible.value = false
      fetchData()
    } else {
      ElMessage.error(data.message || '操作失败')
    }
  } catch {
    ElMessage.error('操作失败')
  }
}

onMounted(() => {
  fetchData()
  fetchStorages()
})
</script>

<style lang="scss" scoped>
.check-page {
  .search-card { margin-bottom: 16px; }
  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      .header-actions { display: flex; gap: 8px; }
    }
  }
  .pagination-wrapper { margin-top: 16px; display: flex; justify-content: flex-end; }
}
</style>