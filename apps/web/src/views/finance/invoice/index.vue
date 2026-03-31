<template>
  <div class="invoice-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="发票号">
          <el-input v-model="searchForm.keyword" placeholder="发票号" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="发票类型">
          <el-select v-model="searchForm.type" placeholder="全部" clearable style="width: 120px">
            <el-option label="采购发票" value="buy" />
            <el-option label="销售发票" value="sell" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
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
          <span>发票列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd('buy')">新增采购发票</el-button>
            <el-button type="success" :icon="Plus" @click="handleAdd('sell')">新增销售发票</el-button>
          </div>
        </div>
      </template>

      <el-table :data="invoiceList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="KpNo" label="发票号" width="150" />
        <el-table-column prop="invoiceType" label="发票类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.type === 'buy' ? 'warning' : 'success'" size="small">
              {{ row.invoiceType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="KpDate" label="日期" width="110" />
        <el-table-column prop="partyName" label="供应商/客户" min-width="150">
          <template #default="{ row }">
            {{ row.partyName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额" width="120">
          <template #default="{ row }">
            {{ row.amount ? `¥${row.amount.toFixed(2)}` : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="Invoicetype" label="发票种类" width="100" />
        <el-table-column prop="taxAmount" label="税额" width="120">
          <template #default="{ row }">
            {{ row.taxAmount ? `¥${row.taxAmount.toFixed(2)}` : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="Operator" label="操作员" width="100" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.Flage_pass ? 'success' : 'info'" size="small">
              {{ row.Flage_pass ? '已审核' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button v-if="!row.Flage_pass" type="success" link size="small" @click="handlePass(row)">审核</el-button>
            <el-button v-if="!row.Flage_pass" type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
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
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑发票' : (invoiceForm.type === 'buy' ? '新增采购发票' : '新增销售发票')" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="invoiceForm" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发票类型">
              <el-input :value="invoiceForm.type === 'buy' ? '采购发票' : '销售发票'" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发票号" prop="invoiceNo">
              <el-input v-model="invoiceForm.invoiceNo" placeholder="请输入发票号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="日期" prop="invoiceDate">
              <el-date-picker v-model="invoiceForm.invoiceDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="invoiceForm.type === 'buy' ? '供应商' : '客户'" prop="partyId">
              <el-select v-model="invoiceForm.partyId" :placeholder="invoiceForm.type === 'buy' ? '选择供应商' : '选择客户'" filterable style="width: 100%">
                <el-option v-for="item in partyList" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="金额" prop="amount">
              <el-input-number v-model="invoiceForm.amount" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="税额" prop="taxAmount">
              <el-input-number v-model="invoiceForm.taxAmount" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发票种类" prop="invoiceTypeCategory">
              <el-select v-model="invoiceForm.invoiceTypeCategory" placeholder="选择发票种类" style="width: 100%">
                <el-option label="增值税专用发票" value="增值税专用发票" />
                <el-option label="增值税普通发票" value="增值税普通发票" />
                <el-option label="电子发票" value="电子发票" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="操作员" prop="operator">
              <el-input v-model="invoiceForm.operator" placeholder="请输入操作员" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="invoiceForm.remark" type="textarea" :rows="2" placeholder="备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { invoiceApi, supplierApi, customerApi } from '@/api'

const loading = ref(false)
const dialogVisible = ref(false)
const editId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  type: '',
  dateRange: [] as string[],
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const invoiceList = ref<any[]>([])
const partyList = ref<{ id: number; name: string }[]>([])

const invoiceForm = reactive({
  type: 'buy' as 'buy' | 'sell',
  invoiceNo: '',
  invoiceDate: '',
  partyId: null as number | null,
  amount: 0,
  taxAmount: 0,
  invoiceTypeCategory: '',
  operator: '',
  remark: '',
})

const rules: FormRules = {
  invoiceDate: [{ required: true, message: '请选择日期', trigger: 'change' }],
  partyId: [{ required: true, message: '请选择供应商/客户', trigger: 'change' }],
}

const handleSearch = async () => {
  pagination.page = 1
  await fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.dateRange = []
  fetchData()
}

const fetchData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
    }
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.type) params.type = searchForm.type
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }
    const res = await invoiceApi.getList(params)
    invoiceList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    console.error('Failed to fetch invoices:', error)
  } finally {
    loading.value = false
  }
}

const loadPartyList = async (type: 'buy' | 'sell') => {
  try {
    if (type === 'buy') {
      const res = await supplierApi.getList({ pageSize: 1000 })
      partyList.value = ((res as any).items || []).map((item: any) => ({
        id: item.id,
        name: item.Supplier || '',
      }))
    } else {
      const res = await customerApi.getList({ pageSize: 1000 })
      partyList.value = ((res as any).items || []).map((item: any) => ({
        id: item.id,
        name: item.Customer || '',
      }))
    }
  } catch (error) {
    console.error('Failed to load party list:', error)
  }
}

const handleAdd = async (type: 'buy' | 'sell') => {
  editId.value = null
  invoiceForm.type = type
  invoiceForm.invoiceNo = ''
  invoiceForm.invoiceDate = new Date().toISOString().slice(0, 10)
  invoiceForm.partyId = null
  invoiceForm.amount = 0
  invoiceForm.taxAmount = 0
  invoiceForm.invoiceTypeCategory = ''
  invoiceForm.operator = ''
  invoiceForm.remark = ''
  await loadPartyList(type)
  dialogVisible.value = true
}

const handleEdit = async (row: any) => {
  editId.value = row.id
  invoiceForm.type = row.type
  invoiceForm.invoiceNo = row.No_kp || ''
  invoiceForm.invoiceDate = row.KpDate || ''
  invoiceForm.partyId = row.partyId || null
  invoiceForm.amount = row.amount || 0
  invoiceForm.taxAmount = row.taxAmount || 0
  invoiceForm.invoiceTypeCategory = row.Invoicetype || ''
  invoiceForm.operator = row.Operator || ''
  invoiceForm.remark = row.Bz || ''
  await loadPartyList(row.type)
  dialogVisible.value = true
}

const handlePass = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要审核该发票吗?`, '提示', { type: 'warning' })
    if (row.type === 'buy') {
      await invoiceApi.passBuy(row.id)
    } else {
      await invoiceApi.passSell(row.id)
    }
    ElMessage.success('审核成功')
    fetchData()
  } catch {
    // Cancelled
  }
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除该发票吗?`, '警告', { type: 'warning' })
    if (row.type === 'buy') {
      await invoiceApi.deleteBuy(row.id)
    } else {
      await invoiceApi.deleteSell(row.id)
    }
    ElMessage.success('删除成功')
    fetchData()
  } catch {
    // Cancelled
  }
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return

  try {
    const data: any = {
      KpNo: invoiceForm.invoiceNo,
      KpDate: invoiceForm.invoiceDate,
      Supplier_N: invoiceForm.type === 'buy' ? invoiceForm.partyId : undefined,
      Customer_N: invoiceForm.type === 'sell' ? invoiceForm.partyId : undefined,
      Money_kp: invoiceForm.amount,
      Money_tax: invoiceForm.taxAmount,
      Invoicetype: invoiceForm.invoiceTypeCategory,
      Operator: invoiceForm.operator,
      Bz: invoiceForm.remark,
    }

    if (editId.value) {
      if (invoiceForm.type === 'buy') {
        await invoiceApi.updateBuy(editId.value, data)
      } else {
        await invoiceApi.updateSell(editId.value, data)
      }
      ElMessage.success('修改成功')
    } else {
      if (invoiceForm.type === 'buy') {
        await invoiceApi.createBuy(data)
      } else {
        await invoiceApi.createSell(data)
      }
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败，请重试')
  }
}

watch([() => pagination.page, () => pagination.pageSize], () => {
  fetchData()
})

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.invoice-page {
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