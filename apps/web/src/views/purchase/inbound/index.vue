<template>
  <div class="purchase-inbound-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="入库单号">
          <el-input v-model="searchForm.keyword" placeholder="入库单号" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="日期范围">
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
        <el-form-item label="供应商">
          <el-select v-model="searchForm.supplierId" placeholder="全部供应商" clearable style="width: 180px">
            <el-option v-for="item in supplierList" :key="item.id" :label="item.Supplier" :value="item.id" />
          </el-select>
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
          <span>采购入库列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">新增入库</el-button>
          </div>
        </div>
      </template>

      <el-table :data="inboundList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="SendNo" label="入库单号" width="150" fixed />
        <el-table-column prop="SendDate" label="入库日期" width="120" />
        <el-table-column label="供应商" min-width="150">
          <template #default="{ row }">{{ row.supplier?.Supplier || '-' }}</template>
        </el-table-column>
        <el-table-column prop="Invoicetype" label="发票类型" width="120" />
        <el-table-column prop="Salor" label="业务员" width="100" />
        <el-table-column prop="Operator" label="操作员" width="100" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.Flage_pass ? 'success' : 'warning'">
              {{ row.Flage_pass ? '已审核' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button v-if="!row.Flage_pass" type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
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
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑入库单' : '新增入库单'" width="900px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="入库日期" prop="sendDate">
              <el-date-picker v-model="form.sendDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商" prop="supplierId">
              <el-select v-model="form.supplierId" placeholder="请选择供应商" style="width: 100%" filterable>
                <el-option v-for="item in supplierList" :key="item.id" :label="item.Supplier" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发票类型">
              <el-select v-model="form.invoiceType" placeholder="请选择" style="width: 100%">
                <el-option label="增值税专用发票" value="增值税专用发票" />
                <el-option label="增值税普通发票" value="增值税普通发票" />
                <el-option label="收据" value="收据" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业务员">
              <el-input v-model="form.salor" placeholder="业务员" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="收货地址">
              <el-input v-model="form.deliveryAddr" placeholder="收货地址" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="操作员">
              <el-input v-model="form.operator" placeholder="操作员" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="备注" />
        </el-form-item>

        <el-divider content-position="left">配件明细</el-divider>

        <div class="items-toolbar">
          <el-button type="primary" size="small" @click="handleAddItem">添加配件</el-button>
        </div>

        <el-table :data="form.items" stripe style="width: 100%" max-height="300">
          <el-table-column label="配件编码" width="150">
            <template #default="{ row, $index }">
              <el-input v-model="row.partCode" size="small" placeholder="编码" @input="calcAmount($index)" />
            </template>
          </el-table-column>
          <el-table-column label="配件名称" min-width="180">
            <template #default="{ row, $index }">
              <el-input v-model="row.name" size="small" placeholder="名称" @input="calcAmount($index)" />
            </template>
          </el-table-column>
          <el-table-column label="单位" width="80">
            <template #default="{ row }">
              <el-input v-model="row.unit" size="small" placeholder="单位" />
            </template>
          </el-table-column>
          <el-table-column label="数量" width="100">
            <template #default="{ row, $index }">
              <el-input-number v-model="row.quantity" size="small" :min="0" :precision="2" controls-position="right" @change="calcAmount($index)" />
            </template>
          </el-table-column>
          <el-table-column label="单价" width="100">
            <template #default="{ row, $index }">
              <el-input-number v-model="row.price" size="small" :min="0" :precision="2" controls-position="right" @change="calcAmount($index)" />
            </template>
          </el-table-column>
          <el-table-column label="金额" width="100">
            <template #default="{ row }">
              <span>¥{{ Number(row.amount || 0).toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="70">
            <template #default="{ $index }">
              <el-button type="danger" link size="small" @click="handleRemoveItem($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="total-amount">
          <span>合计金额：¥{{ totalAmount.toFixed(2) }}</span>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="入库单详情" width="900px" destroy-on-close>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="入库单号">{{ currentInbound?.SendNo }}</el-descriptions-item>
        <el-descriptions-item label="入库日期">{{ currentInbound?.SendDate }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentInbound?.supplier?.Supplier || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发票类型">{{ currentInbound?.Invoicetype || '-' }}</el-descriptions-item>
        <el-descriptions-item label="业务员">{{ currentInbound?.Salor || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentInbound?.Flage_pass ? 'success' : 'warning'">
            {{ currentInbound?.Flage_pass ? '已审核' : '待审核' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作员">{{ currentInbound?.Operator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核人">{{ currentInbound?.Operator_pass || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核日期">{{ currentInbound?.Date_pass || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="3">{{ currentInbound?.Bz || '-' }}</el-descriptions-item>
      </el-descriptions>
      
      <el-divider content-position="left">配件明细</el-divider>
      
      <el-table :data="inboundItems" v-loading="itemsLoading" stripe style="width: 100%">
        <el-table-column prop="Part_code" label="配件编码" width="120" />
        <el-table-column prop="Descript" label="配件名称" min-width="150" />
        <el-table-column prop="Dw" label="单位" width="60" />
        <el-table-column prop="Quantity" label="数量" width="80" />
        <el-table-column label="单价" width="100">
          <template #default="{ row }">¥{{ Number(row.Price || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="金额" width="100">
          <template #default="{ row }">¥{{ Number(row.Amount || 0).toFixed(2) }}</template>
        </el-table-column>
      </el-table>
      
      <div class="total-amount">
        <span>合计金额：¥{{ detailTotalAmount.toFixed(2) }}</span>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { purchaseInboundApi, supplierApi, type PurchaseInbound, type PurchaseInboundItem, type Supplier } from '@/api'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const editId = ref<number | null>(null)
const formRef = ref<FormInstance>()
const supplierList = ref<Supplier[]>([])

const searchForm = reactive({ keyword: '', supplierId: undefined as number | undefined })
const dateRange = ref<[string, string] | null>(null)
const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
const inboundList = ref<PurchaseInbound[]>([])
const currentInbound = ref<PurchaseInbound | null>(null)
const inboundItems = ref<PurchaseInboundItem[]>([])
const itemsLoading = ref(false)

interface FormItem {
  partCode: string
  name: string
  unit: string
  quantity: number
  price: number
  amount: number
}

const form = reactive({
  sendDate: '',
  supplierId: undefined as number | undefined,
  invoiceType: '',
  deliveryAddr: '',
  salor: '',
  operator: '',
  remark: '',
  items: [] as FormItem[],
})

const rules: FormRules = {
  sendDate: [{ required: true, message: '请选择入库日期', trigger: 'change' }],
  supplierId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
}

const totalAmount = computed(() => form.items.reduce((sum, item) => sum + Number(item.amount || 0), 0))

const detailTotalAmount = computed(() => inboundItems.value.reduce((sum, item) => sum + Number(item.Amount || 0), 0))

const calcAmount = (index: number) => {
  const item = form.items[index]
  if (item) {
    item.amount = Number(item.quantity || 0) * Number(item.price || 0)
  }
}

const handleAddItem = () => {
  form.items.push({ partCode: '', name: '', unit: '', quantity: 0, price: 0, amount: 0 })
}

const handleRemoveItem = (index: number) => {
  form.items.splice(index, 1)
}

const fetchSuppliers = async () => {
  try {
    const res = await supplierApi.getList({ pageSize: 1000 })
    supplierList.value = (res as any).items || []
  } catch (error) {
    console.error('获取供应商列表失败', error)
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      keyword: searchForm.keyword || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize,
    }
    if (dateRange.value) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    if (searchForm.supplierId) {
      params.supplierId = searchForm.supplierId
    }
    const res = await purchaseInboundApi.getList(params)
    inboundList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    ElMessage.error('获取采购入库列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { pagination.page = 1; fetchData() }

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.supplierId = undefined
  dateRange.value = null
  fetchData()
}

const handleAdd = () => {
  editId.value = null
  Object.assign(form, {
    sendDate: new Date().toISOString().slice(0, 10),
    supplierId: undefined,
    invoiceType: '',
    deliveryAddr: '',
    salor: '',
    operator: '',
    remark: '',
    items: [],
  })
  dialogVisible.value = true
}

const handleEdit = async (row: PurchaseInbound) => {
  editId.value = row.id
  Object.assign(form, {
    sendDate: row.SendDate || '',
    supplierId: row.Supplier_N || undefined,
    invoiceType: row.Invoicetype || '',
    deliveryAddr: row.DeliveryAddr || '',
    salor: row.Salor || '',
    operator: row.Operator || '',
    remark: row.Bz || '',
    items: [],
  })

  try {
    const items = await purchaseInboundApi.getItems(row.id)
    form.items = (items as PurchaseInboundItem[]).map(item => ({
      partCode: item.Part_code || '',
      name: item.Descript || '',
      unit: item.Dw || '',
      quantity: Number(item.Quantity || 0),
      price: Number(item.Price || 0),
      amount: Number(item.Amount || 0),
    }))
  } catch {
    form.items = []
  }

  dialogVisible.value = true
}

const handleView = async (row: PurchaseInbound) => {
  currentInbound.value = row
  detailDialogVisible.value = true
  itemsLoading.value = true
  try {
    const items = await purchaseInboundApi.getItems(row.id)
    inboundItems.value = items as PurchaseInboundItem[]
  } catch {
    ElMessage.error('获取配件明细失败')
  } finally {
    itemsLoading.value = false
  }
}

const handlePass = async (row: PurchaseInbound) => {
  try {
    await ElMessageBox.confirm('审核后将更新库存，确定要审核该入库单吗？', '审核确认', { type: 'warning' })
    await purchaseInboundApi.pass(row.id)
    ElMessage.success('审核成功，库存已更新')
    fetchData()
  } catch {}
}

const handleDelete = async (row: PurchaseInbound) => {
  try {
    await ElMessageBox.confirm(`确定要删除入库单"${row.SendNo}"吗？`, '警告', { type: 'warning' })
    await purchaseInboundApi.delete(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch {}
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return

  submitLoading.value = true
  try {
    const data = {
      SendDate: form.sendDate,
      Supplier_N: form.supplierId,
      Invoicetype: form.invoiceType,
      DeliveryAddr: form.deliveryAddr,
      Salor: form.salor,
      Operator: form.operator,
      Bz: form.remark,
    }

    if (editId.value) {
      await purchaseInboundApi.update(editId.value, data)
      for (const item of form.items) {
        if (!(item as any).id) {
          await purchaseInboundApi.addItem(editId.value, {
            Part_code: item.partCode,
            Descript: item.name,
            Dw: item.unit,
            Quantity: item.quantity,
            Price: item.price,
            Amount: item.amount,
          })
        }
      }
      ElMessage.success('修改成功')
    } else {
      const created = await purchaseInboundApi.create(data)
      for (const item of form.items) {
        await purchaseInboundApi.addItem((created as any).id, {
          Part_code: item.partCode,
          Descript: item.name,
          Dw: item.unit,
          Quantity: item.quantity,
          Price: item.price,
          Amount: item.amount,
        })
      }
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    submitLoading.value = false
  }
}

onMounted(() => {
  fetchSuppliers()
  fetchData()
})
</script>

<style lang="scss" scoped>
.purchase-inbound-page {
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
  .items-toolbar { margin-bottom: 12px; }
  .total-amount {
    margin-top: 16px;
    text-align: right;
    font-size: 16px;
    font-weight: bold;
    color: #409eff;
  }
}
</style>