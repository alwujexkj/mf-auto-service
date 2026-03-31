<template>
  <div class="outbound">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="出库单号">
          <el-input v-model="searchForm.keyword" placeholder="请输入出库单号" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker v-model="searchForm.startDate" type="date" placeholder="选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 150px" />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker v-model="searchForm.endDate" type="date" placeholder="选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 150px" />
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
          <span>出库单列表</span>
          <el-button type="primary" :icon="Plus" @click="handleAdd">新增出库</el-button>
        </div>
      </template>

      <el-table :data="outboundList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="OutboundNo" label="出库单号" width="150" />
        <el-table-column prop="OutboundDate" label="出库日期" width="120" />
        <el-table-column prop="Worker" label="领用人" width="100" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.Flage_pass ? 'success' : 'info'">{{ row.Flage_pass ? '已审核' : '待审核' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="配件明细" min-width="200">
          <template #default="{ row }">
            <div v-if="row.items && row.items.length > 0">
              <el-tag v-for="item in row.items.slice(0, 3)" :key="item.id" style="margin-right: 4px; margin-bottom: 2px" size="small">
                {{ item.Descript || item.Part_code }} x{{ item.Quantity }}
              </el-tag>
              <el-tag v-if="row.items.length > 3" size="small">+{{ row.items.length - 3 }}</el-tag>
            </div>
            <span v-else style="color: #999">暂无配件</span>
          </template>
        </el-table-column>
        <el-table-column prop="Operator" label="操作人" width="100" />
        <el-table-column prop="Date_pass" label="审核日期" width="120">
          <template #default="{ row }">
            {{ row.Date_pass || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="Operator_pass" label="审核人" width="100">
          <template #default="{ row }">
            {{ row.Operator_pass || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="出库单号">
              <el-input v-model="currentOutbound?.OutboundNo" disabled placeholder="系统自动生成" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出库日期">
              <el-input v-model="currentOutbound?.OutboundDate" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="领用人" prop="worker">
              <el-input v-model="form.worker" placeholder="请输入领用人姓名" :disabled="isView" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注">
              <el-input v-model="form.bz" placeholder="请输入备注" :disabled="isView" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">配件明细</el-divider>

        <div v-if="!isView" style="margin-bottom: 12px">
          <el-button type="primary" size="small" @click="handleAddItem">添加配件</el-button>
        </div>

        <el-table :data="form.items" border style="width: 100%">
          <el-table-column label="配件编号" width="150">
            <template #default="{ row }">
              <el-input v-model="row.partCode" placeholder="配件编号" size="small" :disabled="isView" @change="handlePartCodeChange(row)" />
            </template>
          </el-table-column>
          <el-table-column label="配件名称" min-width="180">
            <template #default="{ row }">
              <el-input v-model="row.descript" placeholder="配件名称" size="small" :disabled="isView" />
            </template>
          </el-table-column>
          <el-table-column label="数量" width="100">
            <template #default="{ row }">
              <el-input-number v-model="row.quantity" :min="1" size="small" :disabled="isView" @change="handleCalcAmount(row)" />
            </template>
          </el-table-column>
          <el-table-column label="单价" width="100">
            <template #default="{ row }">
              <el-input-number v-model="row.price" :min="0" :precision="2" size="small" :disabled="isView" @change="handleCalcAmount(row)" />
            </template>
          </el-table-column>
          <el-table-column label="金额" width="100">
            <template #default="{ row }">
              {{ ((row.quantity || 0) * (row.price || 0)).toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column v-if="!isView" label="操作" width="80">
            <template #default="{ $index }">
              <el-button type="danger" link size="small" @click="handleRemoveItem($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div style="margin-top: 12px; text-align: right">
          <span>合计金额：<strong style="color: #409eff; font-size: 18px">{{ totalAmount.toFixed(2) }}</strong> 元</span>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
        <el-button v-if="!isView && !isEdit" type="primary" @click="handleSubmit">提交</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="partsDialogVisible" title="选择配件" width="600px">
      <el-input v-model="partsKeyword" placeholder="输入配件编号或名称搜索" clearable style="margin-bottom: 12px" @keyup.enter="searchParts" />
      <el-table :data="partsList" v-loading="partsLoading" max-height="400px" style="width: 100%">
        <el-table-column prop="Part_code" label="配件编号" width="120" />
        <el-table-column prop="Descript" label="配件名称" min-width="150" />
        <el-table-column prop="Quantity" label="库存" width="80" />
        <el-table-column prop="Sell_price" label="售价" width="80" />
        <el-table-column label="操作" width="80">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="selectPart(row)">选择</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { outboundApi, materialApi } from '@/api'

interface OutboundItem {
  partCode: string
  descript: string
  quantity: number
  price: number
  amount: number
}

const loading = ref(false)
const dialogVisible = ref(false)
const partsDialogVisible = ref(false)
const partsLoading = ref(false)
const isView = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const currentOutbound = ref<any>(null)

const searchForm = reactive({
  keyword: '',
  startDate: '',
  endDate: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const outboundList = ref<any[]>([])
const partsList = ref<any[]>([])
const partsKeyword = ref('')

const form = reactive({
  worker: '',
  bz: '',
  items: [] as OutboundItem[],
})

const rules: FormRules = {
  worker: [{ required: true, message: '请输入领用人', trigger: 'blur' }],
}

const dialogTitle = computed(() => {
  if (isView.value) return '查看出库单'
  if (isEdit.value) return '编辑出库单'
  return '新增出库单'
})

const totalAmount = computed(() => {
  return form.items.reduce((sum, item) => sum + (item.quantity || 0) * (item.price || 0), 0)
})

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  fetchData()
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await outboundApi.getList({
      keyword: searchForm.keyword || undefined,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    outboundList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    console.error('Failed to fetch outbound list:', error)
    ElMessage.error('获取出库单列表失败')
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isView.value = false
  isEdit.value = false
  currentOutbound.value = null
  Object.assign(form, { worker: '', bz: '', items: [] })
  dialogVisible.value = true
}

const handleView = async (row: any) => {
  isView.value = true
  isEdit.value = false
  try {
    const res = await outboundApi.getById(row.id)
    currentOutbound.value = res
    Object.assign(form, {
      worker: res.Worker || '',
      bz: res.Bz || '',
      items: (res.items || []).map((item: any) => ({
        partCode: item.Part_code || '',
        descript: item.Descript || '',
        quantity: Number(item.Quantity) || 0,
        price: Number(item.Price) || 0,
        amount: Number(item.Amount) || 0,
      })),
    })
    dialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取出库单详情失败')
  }
}

const handlePass = async (row: any) => {
  try {
    await ElMessageBox.confirm('确认审核该出库单？审核后将扣减库存。', '提示', { type: 'warning' })
    await outboundApi.pass(row.id)
    ElMessage.success('审核成功')
    fetchData()
  } catch {
    // Cancelled
  }
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该出库单吗?', '警告', { type: 'warning' })
    await outboundApi.delete(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch {
    // Cancelled
  }
}

const handleAddItem = () => {
  partsDialogVisible.value = true
  searchParts()
}

const searchParts = async () => {
  partsLoading.value = true
  try {
    const res = await materialApi.getList({
      keyword: partsKeyword.value || undefined,
      page: 1,
      pageSize: 50,
    })
    partsList.value = (res as any).items || []
  } catch (error) {
    ElMessage.error('搜索配件失败')
  } finally {
    partsLoading.value = false
  }
}

const selectPart = (part: any) => {
  form.items.push({
    partCode: part.Part_code || '',
    descript: part.Descript || '',
    quantity: 1,
    price: Number(part.Sell_price) || 0,
    amount: Number(part.Sell_price) || 0,
  })
  partsDialogVisible.value = false
}

const handleRemoveItem = (index: number) => {
  form.items.splice(index, 1)
}

const handlePartCodeChange = async (row: OutboundItem) => {
  if (row.partCode) {
    try {
      const res = await materialApi.getList({ keyword: row.partCode, pageSize: 1 })
      if ((res as any).items && (res as any).items.length > 0) {
        const part = (res as any).items[0]
        row.descript = part.Descript || row.descript
        row.price = Number(part.Sell_price) || row.price
      }
    } catch (error) {
      // Ignore autocomplet errors
    }
  }
}

const handleCalcAmount = (row: OutboundItem) => {
  row.amount = (row.quantity || 0) * (row.price || 0)
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return

  if (form.items.length === 0) {
    ElMessage.warning('请添加至少一条配件明细')
    return
  }

  try {
    await outboundApi.create({
      worker: form.worker,
      bz: form.bz,
      items: form.items.map(item => ({
        partCode: item.partCode,
        descript: item.descript,
        quantity: item.quantity,
        price: item.price,
        amount: item.amount,
      })),
    })
    ElMessage.success('出库单创建成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('创建出库单失败')
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.outbound {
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