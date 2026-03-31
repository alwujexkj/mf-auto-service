<template>
  <div class="payment-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="付款单号">
          <el-input v-model="searchForm.keyword" placeholder="请输入付款单号" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="供应商">
          <el-select v-model="searchForm.supplierId" placeholder="全部" clearable filterable style="width: 180px">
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
          <span>付款登记列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">新增付款</el-button>
          </div>
        </div>
      </template>

      <el-table :data="paymentList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="PayNo" label="付款单号" width="150" />
        <el-table-column label="付款日期" width="110">
          <template #default="{ row }">
            {{ row.PayDate ? row.PayDate.slice(0, 10) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="供应商" min-width="120">
          <template #default="{ row }">
            {{ row.supplier?.Supplier || row.supplierName || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="付款金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ Number(row.Money_pay || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="付款方式" width="100">
          <template #default="{ row }">
            {{ row.Paymethod || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="Operator" label="制单人" width="80" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.Flage_pass ? 'success' : 'info'">
              {{ row.Flage_pass ? '已审核' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)" v-if="!row.Flage_pass">编辑</el-button>
            <el-button type="warning" link size="small" @click="handlePass(row)" v-if="!row.Flage_pass">审核</el-button>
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

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑付款' : '新增付款'" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="付款日期" prop="payDate">
              <el-date-picker v-model="form.payDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商" prop="supplierId">
              <el-select v-model="form.supplierId" placeholder="请选择供应商" filterable style="width: 100%">
                <el-option v-for="s in supplierList" :key="s.id" :label="s.Supplier" :value="s.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="付款金额" prop="moneyPay">
              <el-input-number v-model="form.moneyPay" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="付款方式" prop="payMethod">
              <el-select v-model="form.payMethod" placeholder="请选择付款方式" style="width: 100%">
                <el-option label="银行转账" value="银行转账" />
                <el-option label="现金" value="现金" />
                <el-option label="支票" value="支票" />
                <el-option label="承兑汇票" value="承兑汇票" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发票金额">
              <el-input-number v-model="form.moneyKp" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发票类型">
              <el-select v-model="form.invoiceType" placeholder="请选择" style="width: 100%">
                <el-option label="增值税专用发票" value="增值税专用发票" />
                <el-option label="增值税普通发票" value="增值税普通发票" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="付款详情" width="600px" destroy-on-close>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="付款单号">{{ currentPayment?.PayNo }}</el-descriptions-item>
        <el-descriptions-item label="付款日期">{{ currentPayment?.PayDate?.slice(0, 10) }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentPayment?.supplier?.Supplier || '-' }}</el-descriptions-item>
        <el-descriptions-item label="付款金额">¥{{ Number(currentPayment?.Money_pay || 0).toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="付款方式">{{ currentPayment?.Paymethod || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发票类型">{{ currentPayment?.Invoicetype || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发票金额">¥{{ Number(currentPayment?.Money_kp || 0).toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="制单人">{{ currentPayment?.Operator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentPayment?.Flage_pass ? 'success' : 'info'">
            {{ currentPayment?.Flage_pass ? '已审核' : '待审核' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核人">{{ currentPayment?.Operator_pass || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核日期">{{ currentPayment?.Date_pass?.slice(0, 10) || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentPayment?.Bz || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { paymentApi, supplierApi } from '@/api'

const loading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const editId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  supplierId: null as number | null,
})

const dateRange = ref<[string, string] | null>(null)

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const paymentList = ref<any[]>([])
const supplierList = ref<any[]>([])
const currentPayment = ref<any>(null)

const form = reactive({
  payDate: '',
  supplierId: null as number | null,
  moneyPay: 0,
  payMethod: '',
  moneyKp: 0,
  invoiceType: '',
  remark: '',
})

const rules: FormRules = {
  supplierId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  moneyPay: [{ required: true, message: '请输入付款金额', trigger: 'blur' }],
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.supplierId = null
  dateRange.value = null
  fetchData()
}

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
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.supplierId) params.supplierId = searchForm.supplierId
    if (dateRange.value && dateRange.value[0]) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }

    const res = await paymentApi.getList(params)
    paymentList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    console.error('Failed to fetch payment list:', error)
    ElMessage.error('获取付款列表失败')
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  editId.value = null
  Object.assign(form, { payDate: '', supplierId: null, moneyPay: 0, payMethod: '', moneyKp: 0, invoiceType: '', remark: '' })
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  editId.value = row.id
  Object.assign(form, {
    payDate: row.PayDate?.slice(0, 10) || '',
    supplierId: row.Supplier_N || row.supplier?.id || null,
    moneyPay: Number(row.Money_pay) || 0,
    payMethod: row.Paymethod || '',
    moneyKp: Number(row.Money_kp) || 0,
    invoiceType: row.Invoicetype || '',
    remark: row.Bz || '',
  })
  dialogVisible.value = true
}

const handleView = async (row: any) => {
  try {
    const res = await paymentApi.getById(row.id)
    currentPayment.value = res
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('获取付款详情失败')
  }
}

const handlePass = async (row: any) => {
  try {
    await ElMessageBox.confirm('确认审核该付款记录?', '提示', { type: 'warning' })
    await paymentApi.pass(row.id, '管理员')
    ElMessage.success('审核成功')
    fetchData()
  } catch {
    // Cancelled
  }
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该付款记录吗?', '警告', { type: 'warning' })
    await paymentApi.delete(row.id)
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
      payDate: form.payDate || undefined,
      supplierId: form.supplierId || undefined,
      moneyPay: form.moneyPay,
      payMethod: form.payMethod || undefined,
      moneyKp: form.moneyKp || undefined,
      invoiceType: form.invoiceType || undefined,
      remark: form.remark || undefined,
    }

    if (editId.value) {
      await paymentApi.update(editId.value, data)
      ElMessage.success('修改成功')
    } else {
      await paymentApi.create(data)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败，请重试')
  }
}

onMounted(() => {
  fetchSuppliers()
  fetchData()
})
</script>

<style lang="scss" scoped>
.payment-page {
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