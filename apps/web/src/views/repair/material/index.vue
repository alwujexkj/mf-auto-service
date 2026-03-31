<template>
  <div class="material-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="领料单号">
          <el-input v-model="searchForm.keyword" placeholder="领料单号" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="工单号">
          <el-input v-model="searchForm.orderNo" placeholder="工单号" clearable style="width: 180px" />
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
          <span>配件领料列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">新增领料</el-button>
          </div>
        </div>
      </template>

      <el-table :data="stockoutList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="FactsoNo" label="领料单号" width="150" fixed />
        <el-table-column prop="FactsoDate" label="领料日期" width="110">
          <template #default="{ row }">
            {{ row.FactsoDate || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="FactNo" label="工单号" width="130">
          <template #default="{ row }">
            {{ row.FactNo || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="Worker" label="领料人" width="100">
          <template #default="{ row }">
            {{ row.Worker || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="Operator" label="操作员" width="90">
          <template #default="{ row }">
            {{ row.Operator || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.Flage_pass ? 'success' : 'warning'">
              {{ row.Flage_pass ? '已审核' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="Bz" label="备注" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.Bz || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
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

    <el-dialog v-model="dialogVisible" title="新增领料单" width="550px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工单号" prop="factNo">
              <el-input v-model="form.factNo" placeholder="请输入工单号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="领料人" prop="worker">
              <el-select v-model="form.worker" placeholder="请选择领料人" filterable style="width: 100%">
                <el-option v-for="emp in employeeList" :key="emp.N" :label="emp.Name" :value="emp.Name" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="bz">
          <el-input v-model="form.bz" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="领料单详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="领料单号">{{ currentStockout?.FactsoNo }}</el-descriptions-item>
        <el-descriptions-item label="领料日期">{{ currentStockout?.FactsoDate }}</el-descriptions-item>
        <el-descriptions-item label="工单号">{{ currentStockout?.FactNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="领料人">{{ currentStockout?.Worker || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作员">{{ currentStockout?.Operator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentStockout?.Flage_pass ? 'success' : 'warning'">
            {{ currentStockout?.Flage_pass ? '已审核' : '待审核' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核人">{{ currentStockout?.Operator_pass || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核日期">{{ currentStockout?.Date_pass || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentStockout?.Bz || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { stockOutApi, employeeApi } from '@/api'

const loading = ref(false)
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const formRef = ref<FormInstance>()
const currentStockout = ref<any>(null)
const employeeList = ref<any[]>([])

const searchForm = reactive({
  keyword: '',
  orderNo: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const stockoutList = ref<any[]>([])

const form = reactive({
  factNo: '',
  worker: '',
  bz: '',
})

const rules: FormRules = {
  worker: [{ required: true, message: '请选择领料人', trigger: 'change' }],
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await stockOutApi.getList({
      keyword: searchForm.keyword || undefined,
      orderNo: searchForm.orderNo || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    stockoutList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    ElMessage.error('获取领料单列表失败')
  } finally {
    loading.value = false
  }
}

const fetchEmployees = async () => {
  try {
    const res = await employeeApi.getList({ pageSize: 100 })
    employeeList.value = (res as any).items || []
  } catch (error) {
    console.error('获取员工列表失败')
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.orderNo = ''
  fetchData()
}

const handleAdd = () => {
  Object.assign(form, { factNo: '', worker: '', bz: '' })
  dialogVisible.value = true
}

const handleView = (row: any) => {
  currentStockout.value = row
  detailDialogVisible.value = true
}

const handlePass = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要审核通过该领料单吗?', '提示', { type: 'warning' })
    await stockOutApi.pass(row.N)
    ElMessage.success('审核成功')
    fetchData()
  } catch {}
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除领料单"${row.FactsoNo}"吗?`, '警告', { type: 'warning' })
    await stockOutApi.delete(row.N)
    ElMessage.success('删除成功')
    fetchData()
  } catch {}
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return

  try {
    await stockOutApi.create({
      FactNo: form.factNo,
      Worker: form.worker,
      Bz: form.bz,
    })
    ElMessage.success('新增领料单成功')
    dialogVisible.value = false
    formRef.value?.resetFields()
    fetchData()
  } catch (error) {
    ElMessage.error('新增失败')
  }
}

onMounted(() => {
  fetchData()
  fetchEmployees()
})
</script>

<style lang="scss" scoped>
.material-page {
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
}
</style>