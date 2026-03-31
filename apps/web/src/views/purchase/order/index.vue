<template>
  <div class="purchase-order">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="订单号">
          <el-input v-model="searchForm.keyword" placeholder="请输入订单号" clearable style="width: 180px" />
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
          <span>采购订单列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">新增订单</el-button>
          </div>
        </div>
      </template>

      <el-table :data="orderList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="orderNo" label="订单号" width="150" />
        <el-table-column label="订单日期" width="110">
          <template #default="{ row }">
            {{ row.orderDate ? row.orderDate.slice(0, 10) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="供应商" min-width="120">
          <template #default="{ row }">
            {{ row.supplier?.Supplier || row.supplierName || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="总金额" width="100" align="right">
          <template #default="{ row }">
            ¥{{ (row.totalAmount || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="salor" label="业务员" width="80" />
        <el-table-column prop="operator" label="制单人" width="80" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row)">
              {{ getStatusText(row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)" v-if="!row.flagePass">编辑</el-button>
            <el-button type="warning" link size="small" @click="handlePass(row)" v-if="!row.flagePass">审核</el-button>
            <el-button type="success" link size="small" @click="handleFinish(row)" v-if="row.flagePass && !row.flageFinish">完成</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)" v-if="!row.flagePass">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑订单' : '新增订单'" width="700px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="订单日期" prop="orderDate">
              <el-date-picker v-model="form.orderDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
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
            <el-form-item label="发票类型" prop="invoiceType">
              <el-select v-model="form.invoiceType" placeholder="请选择" style="width: 100%">
                <el-option label="增值税专用发票" value="增值税专用发票" />
                <el-option label="增值税普通发票" value="增值税普通发票" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业务员" prop="salor">
              <el-input v-model="form.salor" placeholder="请输入业务员" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="收货地址" prop="deliveryAddr">
          <el-input v-model="form.deliveryAddr" placeholder="请输入收货地址" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="订单详情" width="800px" destroy-on-close>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="订单号">{{ currentOrder?.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="订单日期">{{ currentOrder?.orderDate?.slice(0, 10) }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentOrder?.supplier?.Supplier || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发票类型">{{ currentOrder?.invoicetype || '-' }}</el-descriptions-item>
        <el-descriptions-item label="业务员">{{ currentOrder?.salor || '-' }}</el-descriptions-item>
        <el-descriptions-item label="制单人">{{ currentOrder?.operator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTag(currentOrder)">{{ getStatusText(currentOrder) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核人">{{ currentOrder?.operatorPass || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核日期">{{ currentOrder?.datePass?.slice(0, 10) || '-' }}</el-descriptions-item>
        <el-descriptions-item label="收货地址" :span="3">{{ currentOrder?.deliveryAddr || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="3">{{ currentOrder?.bz || '-' }}</el-descriptions-item>
      </el-descriptions>
      <el-divider>配件明细</el-divider>
      <el-table :data="orderItems" stripe style="width: 100%" max-height="300">
        <el-table-column prop="cargoInfId" label="配件ID" width="80" />
        <el-table-column prop="priceBuy" label="采购价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ Number(row.priceBuy || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="quantity" label="数量" width="80" align="right" />
        <el-table-column prop="priceSell" label="销售价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ Number(row.priceSell || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="bzContent" label="备注" />
      </el-table>
      <div style="margin-top: 16px; text-align: right; font-size: 16px; font-weight: bold;">
        合计金额: ¥{{ calculateTotal().toFixed(2) }}
      </div>
    </el-dialog>

    <el-dialog v-model="addItemVisible" title="添加配件" width="500px">
      <el-form ref="itemFormRef" :model="itemForm" :rules="itemRules" label-width="80px">
        <el-form-item label="配件ID" prop="cargoInfId">
          <el-input v-model.number="itemForm.cargoInfId" placeholder="请输入配件ID" />
        </el-form-item>
        <el-form-item label="采购价" prop="priceBuy">
          <el-input-number v-model="itemForm.priceBuy" :precision="2" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="数量" prop="quantity">
          <el-input-number v-model="itemForm.quantity" :precision="2" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="销售价" prop="priceSell">
          <el-input-number v-model="itemForm.priceSell" :precision="2" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="itemForm.bzContent" type="textarea" :rows="2" placeholder="备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addItemVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAddItem">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { purchaseOrderApi, supplierApi } from '@/api'

const loading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const addItemVisible = ref(false)
const editId = ref<number | null>(null)
const formRef = ref<FormInstance>()
const itemFormRef = ref<FormInstance>()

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

const orderList = ref<any[]>([])
const supplierList = ref<any[]>([])
const currentOrder = ref<any>(null)
const orderItems = ref<any[]>([])

const form = reactive({
  orderDate: '',
  supplierId: null as number | null,
  invoiceType: '',
  deliveryAddr: '',
  salor: '',
  remark: '',
})

const itemForm = reactive({
  cargoInfId: null as number | null,
  priceBuy: 0,
  quantity: 1,
  priceSell: 0,
  bzContent: '',
})

const rules: FormRules = {
  supplierId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
}

const itemRules: FormRules = {
  cargoInfId: [{ required: true, message: '请输入配件ID', trigger: 'blur' }],
  priceBuy: [{ required: true, message: '请输入采购价', trigger: 'blur' }],
  quantity: [{ required: true, message: '请输入数量', trigger: 'blur' }],
}

const getStatusTag = (row: any): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  if (!row) return 'info'
  if (row.flageFinish) return 'success'
  if (row.flagePass) return 'warning'
  return 'info'
}

const getStatusText = (row: any): string => {
  if (!row) return '-'
  if (row.flageFinish) return '已完成'
  if (row.flagePass) return '已审核'
  return '待审核'
}

const calculateTotal = () => {
  return orderItems.value.reduce((sum, item) => {
    return sum + (Number(item.priceBuy) || 0) * (Number(item.quantity) || 0)
  }, 0)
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
    
    const res = await purchaseOrderApi.getList(params)
    orderList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    console.error('Failed to fetch purchase orders:', error)
    ElMessage.error('获取订单列表失败')
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  editId.value = null
  Object.assign(form, { orderDate: '', supplierId: null, invoiceType: '', deliveryAddr: '', salor: '', remark: '' })
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  editId.value = row.id
  Object.assign(form, {
    orderDate: row.orderDate?.slice(0, 10) || '',
    supplierId: row.supplierId || row.supplier?.id || null,
    invoiceType: row.invoicetype || '',
    deliveryAddr: row.deliveryAddr || '',
    salor: row.salor || '',
    remark: row.bz || '',
  })
  dialogVisible.value = true
}

const handleView = async (row: any) => {
  try {
    const res = await purchaseOrderApi.getById(row.id)
    currentOrder.value = res
    orderItems.value = (res as any).contents || []
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('获取订单详情失败')
  }
}

const handlePass = async (row: any) => {
  try {
    await ElMessageBox.confirm('确认审核该订单?', '提示', { type: 'warning' })
    await purchaseOrderApi.pass(row.id, '管理员')
    ElMessage.success('审核成功')
    fetchData()
  } catch {
    // Cancelled
  }
}

const handleFinish = async (row: any) => {
  try {
    await ElMessageBox.confirm('确认完成该订单?', '提示', { type: 'warning' })
    await purchaseOrderApi.finish(row.id, '管理员')
    ElMessage.success('订单已完成')
    fetchData()
  } catch {
    // Cancelled
  }
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该订单吗?', '警告', { type: 'warning' })
    await purchaseOrderApi.delete(row.id)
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
      orderDate: form.orderDate || undefined,
      supplierId: form.supplierId || undefined,
      invoiceType: form.invoiceType || undefined,
      deliveryAddr: form.deliveryAddr || undefined,
      salor: form.salor || undefined,
      remark: form.remark || undefined,
    }
    
    if (editId.value) {
      await purchaseOrderApi.update(editId.value, data)
      ElMessage.success('修改成功')
    } else {
      await purchaseOrderApi.create(data)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败，请重试')
  }
}

const handleAddItem = async () => {
  const valid = await itemFormRef.value?.validate()
  if (!valid || !editId.value) return
  
  try {
    await purchaseOrderApi.addItem(editId.value, {
      cargoInfId: itemForm.cargoInfId || undefined,
      priceBuy: itemForm.priceBuy,
      quantity: itemForm.quantity,
      priceSell: itemForm.priceSell,
      bzContent: itemForm.bzContent || undefined,
    })
    ElMessage.success('添加成功')
    addItemVisible.value = false
    Object.assign(itemForm, { cargoInfId: null, priceBuy: 0, quantity: 1, priceSell: 0, bzContent: '' })
  } catch (error) {
    ElMessage.error('添加失败')
  }
}

onMounted(() => {
  fetchSuppliers()
  fetchData()
})
</script>

<style lang="scss" scoped>
.purchase-order {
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