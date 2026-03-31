<template>
  <div class="customer-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="客户名称/联系人/电话" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="客户类型">
          <el-select v-model="searchForm.type" placeholder="全部" clearable style="width: 120px">
            <el-option label="个人" value="personal" />
            <el-option label="企业" value="company" />
            <el-option label="政府" value="government" />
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
          <span>客户列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">新增客户</el-button>
            <el-button :icon="Download">导出</el-button>
          </div>
        </div>
      </template>

      <el-table :data="customerList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="编号" width="70" />
        <el-table-column prop="name" label="客户名称" min-width="120" />
        <el-table-column prop="contact" label="联系人" width="90" />
        <el-table-column prop="phone" label="联系电话" width="120" />
        <el-table-column prop="type" label="类型" width="80">
          <template #default="{ row }">
            <el-tag :type="row.type === '企业' ? 'primary' : 'success'" size="small">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="cars" label="车辆数" width="80">
          <template #default="{ row }">
            <el-badge :value="row.cars" type="primary" />
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="累计消费" width="100">
          <template #default="{ row }">¥{{ row.totalAmount.toLocaleString() }}</template>
        </el-table-column>
        <el-table-column prop="lastVisit" label="最近到店" width="100" />
        <el-table-column prop="salor" label="业务员" width="80" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">详情</el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="primary" link size="small" @click="handleCars(row)">车辆</el-button>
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
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑客户' : '新增客户'" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入客户名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户类型" prop="type">
              <el-select v-model="form.type" placeholder="请选择" style="width: 100%">
                <el-option label="个人" value="个人" />
                <el-option label="企业" value="企业" />
                <el-option label="政府" value="政府" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系人" prop="contact">
              <el-input v-model="form.contact" placeholder="请输入联系人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="业务员" prop="salor">
              <el-select v-model="form.salor" placeholder="请选择" style="width: 100%">
                <el-option label="张三" value="张三" />
                <el-option label="李四" value="李四" />
                <el-option label="王五" value="王五" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="地区" prop="area">
              <el-input v-model="form.area" placeholder="如：北京市朝阳区" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" placeholder="请输入详细地址" />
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

    <el-dialog v-model="carsDialogVisible" title="客户车辆" width="700px">
      <el-table :data="customerCars" stripe>
        <el-table-column prop="plateNumber" label="车牌号" width="100" />
        <el-table-column prop="model" label="车型" min-width="120" />
        <el-table-column prop="vin" label="车架号" width="160" />
        <el-table-column prop="buyDate" label="购车日期" width="100" />
        <el-table-column prop="insurance" label="保险到期" width="100">
          <template #default="{ row }">
            <el-tag :type="isInsuranceExpiring(row.insurance) ? 'danger' : 'success'" size="small">
              {{ row.insurance }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default>
            <el-button type="primary" link size="small">维修记录</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Download } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { customerApi } from '@/api/customer'

const loading = ref(false)
const dialogVisible = ref(false)
const carsDialogVisible = ref(false)
const editId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  type: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const customerList = ref<any[]>([])

const customerCars = ref([
  { plateNumber: '京A12345', model: '大众朗逸 2023款', vin: 'LSVCA5489E2134567', buyDate: '2022-06-15', insurance: '2026-06-15' },
  { plateNumber: '京B67890', model: '丰田卡罗拉 2022款', vin: 'LVGBN51E9JG123456', buyDate: '2021-09-20', insurance: '2026-09-20' },
])

const form = reactive({
  name: '',
  type: '个人',
  contact: '',
  phone: '',
  salor: '',
  area: '',
  address: '',
  remark: '',
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入客户名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择客户类型', trigger: 'change' }],
  contact: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
}

const isInsuranceExpiring = (date: string) => {
  const insuranceDate = new Date(date)
  const today = new Date()
  const daysDiff = (insuranceDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  return daysDiff < 30
}

const handleSearch = async () => {
  pagination.page = 1
  await fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  fetchData()
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await customerApi.getList({
      keyword: searchForm.keyword || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    customerList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    console.error('Failed to fetch customers:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  editId.value = null
  Object.assign(form, { name: '', type: '个人', contact: '', phone: '', salor: '', area: '', address: '', remark: '' })
  dialogVisible.value = true
}

const handleView = (row: any) => {
  ElMessage.info(`查看客户详情: ${row.name}`)
}

const handleEdit = (row: any) => {
  editId.value = row.id
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleCars = (row: any) => {
  ElMessage.info(`查看客户车辆: ${row.name}`)
  carsDialogVisible.value = true
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除客户"${row.Customer || row.name}"吗?`, '警告', { type: 'warning' })
    await customerApi.delete(row.id)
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
    if (editId.value) {
      await customerApi.update(editId.value, {
        Customer: form.name,
        Type: form.type,
        Man: form.contact,
        Tel: form.phone,
        Area: form.area,
        Address: form.address,
        Note: form.remark,
      })
      ElMessage.success('修改成功')
    } else {
      await customerApi.create({
        Customer: form.name,
        Type: form.type,
        Man: form.contact,
        Tel: form.phone,
        Area: form.area,
        Address: form.address,
        Note: form.remark,
      })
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
})
</script>

<style lang="scss" scoped>
.customer-page {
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