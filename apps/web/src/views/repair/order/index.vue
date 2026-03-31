<template>
  <div class="repair-order">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="工单号/送修人" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="维修类型">
          <el-select v-model="searchForm.repairType" placeholder="全部" clearable style="width: 120px">
            <el-option label="保养" value="保养" />
            <el-option label="维修" value="维修" />
            <el-option label="事故" value="事故" />
            <el-option label="检测" value="检测" />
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
          <span>维修工单列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">接车登记</el-button>
          </div>
        </div>
      </template>

      <el-table :data="orderList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="OrderNo" label="工单号" width="120" fixed />
        <el-table-column label="送修人" width="100">
          <template #default="{ row }">
            {{ row.Man_send || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="联系电话" width="120">
          <template #default="{ row }">
            {{ row.Tel_send || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="维修类型" width="80">
          <template #default="{ row }">
            <el-tag :type="getRepairTypeTag(row.Carrepair_type)">{{ row.Carrepair_type || '-' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="进厂日期" width="100">
          <template #default="{ row }">
            {{ row.Date_in || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row)">
              {{ getStatusText(row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="Salor" label="业务员" width="80" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">查看</el-button>
            <el-button type="primary" link size="small" @click="handleFinish(row)" v-if="!row.Flage_finish">完工</el-button>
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

    <el-dialog v-model="dialogVisible" title="接车登记" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="送修人" prop="manSend">
              <el-input v-model="form.manSend" placeholder="请输入送修人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="telSend">
              <el-input v-model="form.telSend" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="维修类型" prop="repairType">
              <el-select v-model="form.repairType" placeholder="请选择" style="width: 100%">
                <el-option label="保养" value="保养" />
                <el-option label="维修" value="维修" />
                <el-option label="事故" value="事故" />
                <el-option label="检测" value="检测" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业务员" prop="salor">
              <el-input v-model="form.salor" placeholder="请输入业务员" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="故障描述" prop="bzRepair">
          <el-input v-model="form.bzRepair" type="textarea" :rows="3" placeholder="请描述故障情况" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定登记</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { repairOrderApi } from '@/api'

const loading = ref(false)
const dialogVisible = ref(false)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  repairType: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const orderList = ref<any[]>([])

const form = reactive({
  manSend: '',
  telSend: '',
  repairType: '',
  salor: '',
  bzRepair: '',
})

const rules: FormRules = {
  manSend: [{ required: true, message: '请输入送修人', trigger: 'blur' }],
  telSend: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
  repairType: [{ required: true, message: '请选择维修类型', trigger: 'change' }],
}

const getRepairTypeTag = (type: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const map: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = { '保养': 'success', '维修': 'warning', '事故': 'danger', '检测': 'info' }
  return map[type] || 'info'
}

const getStatusTag = (row: any) => {
  if (row.Flage_finish) return 'success'
  if (row.Flage_pass) return 'warning'
  return 'info'
}

const getStatusText = (row: any) => {
  if (row.Flage_finish) return '已完工'
  if (row.Flage_pass) return '已派工'
  return '待派工'
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.repairType = ''
  fetchData()
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await repairOrderApi.getList({
      keyword: searchForm.keyword || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    orderList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    console.error('Failed to fetch repair orders:', error)
    ElMessage.error('获取工单列表失败')
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  Object.assign(form, { manSend: '', telSend: '', repairType: '', salor: '', bzRepair: '' })
  dialogVisible.value = true
}

const handleView = (row: any) => {
  ElMessage.info(`查看工单: ${row.OrderNo}`)
}

const handleFinish = async (row: any) => {
  try {
    await ElMessageBox.confirm('确认该工单已完工?', '提示', { type: 'warning' })
    await repairOrderApi.update(row.N, { Flage_finish: true })
    ElMessage.success('已标记为完工')
    fetchData()
  } catch {
    // Cancelled
  }
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该工单吗?', '警告', { type: 'warning' })
    await repairOrderApi.delete(row.N)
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
    await repairOrderApi.create({
      Man_send: form.manSend,
      Tel_send: form.telSend,
      Carrepair_type: form.repairType,
      Salor: form.salor,
      Bz_repair: form.bzRepair,
      Operator: '管理员',
    })
    ElMessage.success('接车登记成功')
    dialogVisible.value = false
    formRef.value?.resetFields()
    fetchData()
  } catch (error) {
    ElMessage.error('登记失败，请重试')
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.repair-order {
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