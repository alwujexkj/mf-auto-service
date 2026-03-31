<template>
  <div class="sellcash-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="销售单号">
          <el-input v-model="searchForm.keyword" placeholder="请输入销售单号" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 260px"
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
          <span>现款销售列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">新增销售</el-button>
          </div>
        </div>
      </template>

      <el-table :data="sellcashList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="SellNo" label="销售单号" width="150" />
        <el-table-column prop="SellDate" label="销售日期" width="120" />
        <el-table-column prop="customerName" label="客户名称" min-width="150">
          <template #default="{ row }">
            {{ row.customer?.Customer || row.customerName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="InvoiceType" label="发票类型" width="100">
          <template #default="{ row }">
            {{ row.InvoiceType || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="Paymethod" label="支付方式" width="100">
          <template #default="{ row }">
            {{ row.Paymethod || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="Money_fina" label="总金额" width="120" align="right">
          <template #default="{ row }">
            <span class="money">¥{{ row.Money_fina ? Number(row.Money_fina).toLocaleString() : '0' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="Operator" label="操作员" width="90">
          <template #default="{ row }">
            {{ row.Operator || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="Flage_pass" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.Flage_pass ? 'success' : 'warning'" size="small">
              {{ row.Flage_pass ? '已审核' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">详情</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)" :disabled="row.Flage_pass">编辑</el-button>
            <el-button
              type="success"
              link
              size="small"
              @click="handlePass(row)"
              v-if="!row.Flage_pass"
            >审核</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)" :disabled="row.Flage_pass">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑销售单' : '新增销售单'" width="650px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="销售单号" prop="SellNo">
              <el-input v-model="form.SellNo" disabled placeholder="自动生成" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售日期" prop="SellDate">
              <el-date-picker
                v-model="form.SellDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户" prop="Customer_N">
              <el-select
                v-model="form.Customer_N"
                filterable
                placeholder="请选择客户"
                style="width: 100%"
              >
                <el-option
                  v-for="item in customerList"
                  :key="item.id"
                  :label="item.Customer"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发票类型" prop="InvoiceType">
              <el-select v-model="form.InvoiceType" placeholder="请选择" style="width: 100%">
                <el-option label="普通发票" value="普通发票" />
                <el-option label="增值税发票" value="增值税发票" />
                <el-option label="无发票" value="无发票" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="支付方式" prop="Paymethod">
              <el-select v-model="form.Paymethod" placeholder="请选择" style="width: 100%">
                <el-option label="现金" value="现金" />
                <el-option label="银行卡" value="银行卡" />
                <el-option label="微信" value="微信" />
                <el-option label="支付宝" value="支付宝" />
                <el-option label="挂账" value="挂账" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="总金额" prop="Money_fina">
              <el-input-number v-model="form.Money_fina" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="收货地址" prop="DeliveryAddr">
          <el-input v-model="form.DeliveryAddr" placeholder="请输入收货地址" />
        </el-form-item>
        <el-form-item label="操作员" prop="Operator">
          <el-input v-model="form.Operator" placeholder="请输入操作员" />
        </el-form-item>
        <el-form-item label="备注" prop="Bz">
          <el-input v-model="form.Bz" type="textarea" :rows="2" placeholder="备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="销售单详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="销售单号">{{ detailData.SellNo }}</el-descriptions-item>
        <el-descriptions-item label="销售日期">{{ detailData.SellDate }}</el-descriptions-item>
        <el-descriptions-item label="客户名称">{{ detailData.customer?.Customer || detailData.customerName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ detailData.customer?.Man || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ detailData.customer?.Tel || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发票类型">{{ detailData.InvoiceType || '-' }}</el-descriptions-item>
        <el-descriptions-item label="支付方式">{{ detailData.Paymethod || '-' }}</el-descriptions-item>
        <el-descriptions-item label="总金额">
          <span class="money">¥{{ detailData.Money_fina ? Number(detailData.Money_fina).toLocaleString() : '0' }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="收货地址" :span="2">{{ detailData.DeliveryAddr || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作员">{{ detailData.Operator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="detailData.Flage_pass ? 'success' : 'warning'" size="small">
            {{ detailData.Flage_pass ? '已审核' : '待审核' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核人">{{ detailData.Operator_pass || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核日期">{{ detailData.Date_pass || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ detailData.Bz || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { sellCashApi, customerApi } from '@/api/index'

const loading = ref(false)
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const editId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  dateRange: [] as string[],
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const sellcashList = ref<any[]>([])
const customerList = ref<any[]>([])
const detailData = ref<any>({})

const form = reactive({
  SellNo: '',
  SellDate: '',
  Customer_N: null as number | null,
  InvoiceType: '',
  Paymethod: '',
  Money_fina: 0,
  DeliveryAddr: '',
  Operator: '',
  Bz: '',
})

const rules: FormRules = {
  SellDate: [{ required: true, message: '请选择销售日期', trigger: 'change' }],
  Customer_N: [{ required: true, message: '请选择客户', trigger: 'change' }],
}

watch(() => pagination.page, () => {
  fetchData()
})

watch(() => pagination.pageSize, () => {
  pagination.page = 1
  fetchData()
})

const handleSearch = async () => {
  pagination.page = 1
  await fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.dateRange = []
  pagination.page = 1
  fetchData()
}

const fetchData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
    }
    if (searchForm.keyword) {
      params.keyword = searchForm.keyword
    }
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }

    const res = await sellCashApi.getList(params)
    sellcashList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    console.error('Failed to fetch sellcash list:', error)
  } finally {
    loading.value = false
  }
}

const fetchCustomers = async () => {
  try {
    const res = await customerApi.getList({ pageSize: 1000 })
    customerList.value = (res as any).items || []
  } catch (error) {
    console.error('Failed to fetch customers:', error)
  }
}

const handleAdd = () => {
  editId.value = null
  Object.assign(form, {
    SellNo: '',
    SellDate: new Date().toISOString().split('T')[0],
    Customer_N: null,
    InvoiceType: '',
    Paymethod: '',
    Money_fina: 0,
    DeliveryAddr: '',
    Operator: '',
    Bz: '',
  })
  dialogVisible.value = true
}

const handleView = async (row: any) => {
  try {
    const res = await sellCashApi.getById(row.id)
    detailData.value = res
    detailDialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取详情失败')
  }
}

const handleEdit = (row: any) => {
  editId.value = row.id
  Object.assign(form, {
    SellNo: row.SellNo,
    SellDate: row.SellDate,
    Customer_N: row.Customer_N,
    InvoiceType: row.InvoiceType,
    Paymethod: row.Paymethod,
    Money_fina: row.Money_fina ? Number(row.Money_fina) : 0,
    DeliveryAddr: row.DeliveryAddr,
    Operator: row.Operator,
    Bz: row.Bz,
  })
  dialogVisible.value = true
}

const handlePass = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要审核销售单"${row.SellNo}"吗?`, '确认审核', { type: 'info' })
    await sellCashApi.pass(row.id, '管理员')
    ElMessage.success('审核成功')
    fetchData()
  } catch {
    // Cancelled
  }
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除销售单"${row.SellNo}"吗?`, '警告', { type: 'warning' })
    await sellCashApi.delete(row.id)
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
      SellDate: form.SellDate,
      Customer_N: form.Customer_N || undefined,
      InvoiceType: form.InvoiceType || undefined,
      Paymethod: form.Paymethod || undefined,
      Money_fina: form.Money_fina,
      DeliveryAddr: form.DeliveryAddr || undefined,
      Operator: form.Operator || undefined,
      Bz: form.Bz || undefined,
    }

    if (editId.value) {
      await sellCashApi.update(editId.value, data)
      ElMessage.success('修改成功')
    } else {
      await sellCashApi.create(data)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败，请重试')
  }
}

onMounted(() => {
  fetchData()
  fetchCustomers()
})
</script>

<style lang="scss" scoped>
.sellcash-page {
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

  .money {
    color: #f56c6c;
    font-weight: 600;
  }
}
</style>