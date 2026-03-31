<template>
  <div class="dispatch">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="工单号">
          <el-input v-model="searchForm.orderNo" placeholder="工单号" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="派工单号">
          <el-input v-model="searchForm.factNo" placeholder="派工单号" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="待派工" value="pending" />
            <el-option label="进行中" value="in_progress" />
            <el-option label="已完成" value="completed" />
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
          <span>派工单列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">新增派工</el-button>
          </div>
        </div>
      </template>

      <el-table :data="dispatchList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="FactNo" label="派工单号" width="150" fixed />
        <el-table-column label="工单号" width="150">
          <template #default="{ row }">
            {{ row.OrderNo || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="车牌号" width="120">
          <template #default="{ row }">
            {{ row.orderInfo?.carInfo?.CarNo || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="送修人" width="100">
          <template #default="{ row }">
            {{ row.orderInfo?.Man_send || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="维修类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getRepairTypeTag(row.orderInfo?.Carrepair_type)">
              {{ row.orderInfo?.Carrepair_type || '-' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="派工日期" width="110">
          <template #default="{ row }">
            {{ row.FactDate || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="开始时间" width="100">
          <template #default="{ row }">
            <span v-if="row.Date_fact_s">{{ row.Date_fact_s }} {{ row.Time_fact_s || '' }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="完成时间" width="100">
          <template #default="{ row }">
            <span v-if="row.Date_fact_z">{{ row.Date_fact_z }} {{ row.Time_fact_z || '' }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row)">
              {{ getStatusText(row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="Operator" label="操作员" width="80" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)" v-if="!row.Date_fact_z">编辑</el-button>
            <el-button type="success" link size="small" @click="handleComplete(row)" v-if="!row.Date_fact_z">完成</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑派工' : '新增派工'" width="700px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工单号" prop="orderNo">
              <el-select
                v-model="form.orderNo"
                filterable
                remote
                :remote-method="searchOrders"
                placeholder="请选择维修工单"
                style="width: 100%"
                @change="handleOrderChange"
              >
                <el-option
                  v-for="order in orderOptions"
                  :key="order.OrderNo"
                  :label="`${order.OrderNo} - ${order.Man_send || '未知'}`"
                  :value="order.OrderNo!"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="派工单号">
              <el-input :value="form.factNo" disabled placeholder="自动生成" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="派工日期">
              <el-date-picker
                v-model="form.factDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预计完成">
              <el-date-picker
                v-model="form.dateFactZ"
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
            <el-form-item label="开始时间">
              <el-time-picker
                v-model="form.timeFactS"
                placeholder="选择时间"
                value-format="HH:mm"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="技师">
              <el-select
                v-model="form.operator"
                filterable
                placeholder="请选择技师"
                style="width: 100%"
              >
                <el-option
                  v-for="emp in employeeOptions"
                  :key="emp.id"
                  :label="emp.Name || ''"
                  :value="emp.Name || ''"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="form.bz" type="textarea" :rows="3" placeholder="请输入备注信息" />
        </el-form-item>

        <el-divider content-position="left">工单信息</el-divider>
        
        <el-descriptions :column="2" border v-if="selectedOrder">
          <el-descriptions-item label="送修人">{{ selectedOrder.Man_send || '-' }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ selectedOrder.Tel_send || '-' }}</el-descriptions-item>
          <el-descriptions-item label="维修类型">{{ selectedOrder.Carrepair_type || '-' }}</el-descriptions-item>
          <el-descriptions-item label="进厂日期">{{ selectedOrder.Date_in || '-' }}</el-descriptions-item>
          <el-descriptions-item label="故障描述" :span="2">{{ selectedOrder.Bz_repair || '-' }}</el-descriptions-item>
        </el-descriptions>
        <el-empty v-else description="请先选择维修工单" :image-size="60" />
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">{{ isEdit ? '保存' : '确定派工' }}</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="viewDialogVisible" title="派工单详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="派工单号">{{ currentDispatch?.FactNo }}</el-descriptions-item>
        <el-descriptions-item label="工单号">{{ currentDispatch?.OrderNo }}</el-descriptions-item>
        <el-descriptions-item label="派工日期">{{ currentDispatch?.FactDate }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTag(currentDispatch)">
            {{ getStatusText(currentDispatch) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ currentDispatch?.Date_fact_s }} {{ currentDispatch?.Time_fact_s }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{ currentDispatch?.Date_fact_z }} {{ currentDispatch?.Time_fact_z }}</el-descriptions-item>
        <el-descriptions-item label="操作员">{{ currentDispatch?.Operator }}</el-descriptions-item>
        <el-descriptions-item label="审核人">{{ currentDispatch?.Operator_pass || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentDispatch?.Bz || '-' }}</el-descriptions-item>
      </el-descriptions>
      
      <el-divider content-position="left">关联工单信息</el-divider>
      
      <el-descriptions :column="2" border v-if="currentDispatch?.orderInfo">
        <el-descriptions-item label="送修人">{{ currentDispatch.orderInfo?.Man_send || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentDispatch.orderInfo?.Tel_send || '-' }}</el-descriptions-item>
        <el-descriptions-item label="维修类型">
          <el-tag :type="getRepairTypeTag(currentDispatch.orderInfo?.Carrepair_type)">
            {{ currentDispatch.orderInfo?.Carrepair_type || '-' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="进厂日期">{{ currentDispatch.orderInfo?.Date_in || '-' }}</el-descriptions-item>
        <el-descriptions-item label="故障描述" :span="2">{{ currentDispatch.orderInfo?.Bz_repair || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { dispatchApi, repairOrderApi, employeeApi } from '@/api'
import type { Dispatch, RepairOrder, Employee } from '@/api'

const loading = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  orderNo: '',
  factNo: '',
  status: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const dispatchList = ref<Dispatch[]>([])
const orderOptions = ref<RepairOrder[]>([])
const employeeOptions = ref<Employee[]>([])
const selectedOrder = ref<RepairOrder | null>(null)
const currentDispatch = ref<Dispatch | null>(null)

const form = reactive({
  id: 0,
  orderNo: '',
  factNo: '',
  factDate: '',
  dateFactZ: '',
  timeFactS: '',
  operator: '',
  bz: '',
})

const rules: FormRules = {
  orderNo: [{ required: true, message: '请选择维修工单', trigger: 'change' }],
}

const getRepairTypeTag = (type?: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const map: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = { '保养': 'success', '维修': 'warning', '事故': 'danger', '检测': 'info' }
  return map[type || ''] || 'info'
}

const getStatusTag = (row: any) => {
  if (!row) return 'info'
  if (row.Date_fact_z) return 'success'
  if (row.Flage_pass) return 'warning'
  return 'info'
}

const getStatusText = (row: any) => {
  if (!row) return '未知'
  if (row.Date_fact_z) return '已完成'
  if (row.Flage_pass) return '进行中'
  return '待派工'
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.factNo = ''
  searchForm.status = ''
  fetchData()
}

const fetchData = async () => {
  loading.value = true
  try {
    const keyword = searchForm.orderNo || searchForm.factNo || undefined
    const res = await dispatchApi.getList({
      keyword,
      status: searchForm.status || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    dispatchList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    console.error('Failed to fetch dispatches:', error)
    ElMessage.error('获取派工列表失败')
  } finally {
    loading.value = false
  }
}

const fetchOrders = async (keyword?: string) => {
  try {
    const res = await repairOrderApi.getList({
      keyword,
      pageSize: 50,
    })
    orderOptions.value = ((res as any).items || []).filter((item: any) => !item.Flage_finish)
  } catch (error) {
    console.error('Failed to fetch orders:', error)
  }
}

const fetchEmployees = async () => {
  try {
    const res = await employeeApi.getList({ pageSize: 100 })
    employeeOptions.value = ((res as any).items || []).filter((item: any) => item.Name)
  } catch (error) {
    console.error('Failed to fetch employees:', error)
  }
}

const searchOrders = (query: string) => {
  fetchOrders(query)
}

const handleOrderChange = (orderNo: string) => {
  selectedOrder.value = orderOptions.value.find(o => o.OrderNo === orderNo) || null
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(form, { id: 0, orderNo: '', factNo: '', factDate: new Date().toISOString().split('T')[0], dateFactZ: '', timeFactS: '', operator: '', bz: '' })
  selectedOrder.value = null
  fetchOrders()
  fetchEmployees()
  dialogVisible.value = true
}

const handleEdit = (row: Dispatch) => {
  isEdit.value = true
  form.id = row.id
  form.orderNo = row.OrderNo || ''
  form.factNo = row.FactNo || ''
  form.factDate = row.FactDate || ''
  form.dateFactZ = row.Date_fact_z || ''
  form.timeFactS = row.Time_fact_s || ''
  form.operator = row.Operator || ''
  form.bz = row.Bz || ''
  selectedOrder.value = row.orderInfo || null
  fetchOrders()
  fetchEmployees()
  dialogVisible.value = true
}

const handleView = (row: Dispatch) => {
  currentDispatch.value = row
  viewDialogVisible.value = true
}

const handleComplete = async (row: Dispatch) => {
  try {
    await ElMessageBox.confirm('确认该派工单已完成?', '提示', { type: 'warning' })
    await dispatchApi.complete(row.id, '管理员')
    ElMessage.success('派工单已完成')
    fetchData()
  } catch {
    // Cancelled
  }
}

const handleDelete = async (row: Dispatch) => {
  try {
    await ElMessageBox.confirm('确定要删除该派工单吗?', '警告', { type: 'warning' })
    await dispatchApi.delete(row.id)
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
    if (isEdit.value) {
      await dispatchApi.update(form.id, {
        OrderNo: form.orderNo,
        Date_fact_s: form.factDate,
        Time_fact_s: form.timeFactS,
        Date_fact_z: form.dateFactZ,
        Operator: form.operator,
        Bz: form.bz,
      })
      ElMessage.success('更新成功')
    } else {
      await dispatchApi.create({
        orderNo: form.orderNo,
        dateFactS: form.factDate,
        timeFactS: form.timeFactS,
        dateFactZ: form.dateFactZ,
        operator: form.operator,
        bz: form.bz,
        updateOrderStatus: true,
      })
      ElMessage.success('派工成功')
    }
    dialogVisible.value = false
    formRef.value?.resetFields()
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败，请重试')
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.dispatch {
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