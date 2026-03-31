<template>
  <div class="supplier-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="供应商名称">
          <el-input v-model="searchForm.supplierName" placeholder="供应商名称" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="联系人">
          <el-input v-model="searchForm.contact" placeholder="联系人姓名" clearable style="width: 150px" />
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
          <span>供应商列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">新增供应商</el-button>
          </div>
        </div>
      </template>

      <el-table :data="supplierList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="编号" width="70" />
        <el-table-column prop="Supplier" label="供应商名称" min-width="150" />
        <el-table-column prop="Code" label="编码" width="100" />
        <el-table-column prop="Man" label="联系人" width="100" />
        <el-table-column prop="Tel" label="联系电话" width="130" />
        <el-table-column prop="Address" label="地址" min-width="200" show-overflow-tooltip />
        <el-table-column prop="Note" label="备注" width="150" show-overflow-tooltip />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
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

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑供应商' : '新增供应商'" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="供应商名称" prop="Supplier">
              <el-input v-model="form.Supplier" placeholder="请输入供应商名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="编码" prop="Code">
              <el-input v-model="form.Code" placeholder="请输入供应商编码" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系人" prop="Man">
              <el-input v-model="form.Man" placeholder="请输入联系人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="Tel">
              <el-input v-model="form.Tel" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="地址" prop="Address">
          <el-input v-model="form.Address" placeholder="请输入详细地址" />
        </el-form-item>
        <el-form-item label="备注" prop="Note">
          <el-input v-model="form.Note" type="textarea" :rows="2" placeholder="备注信息" />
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { supplierApi } from '@/api/customer'

const loading = ref(false)
const dialogVisible = ref(false)
const editId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  supplierName: '',
  contact: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
})

const supplierList = ref<any[]>([])

const form = reactive({
  Supplier: '',
  Code: '',
  Man: '',
  Tel: '',
  Address: '',
  Note: '',
})

const rules: FormRules = {
  Supplier: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }],
  Man: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  Tel: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
}

const handleSearch = async () => {
  pagination.page = 1
  await fetchData()
}

const handleReset = () => {
  searchForm.supplierName = ''
  searchForm.contact = ''
  fetchData()
}

const fetchData = async () => {
  loading.value = true
  try {
    const keyword = searchForm.supplierName || searchForm.contact
    const res = await supplierApi.getList({
      keyword: keyword || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    supplierList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    console.error('Failed to fetch suppliers:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  editId.value = null
  Object.assign(form, { Supplier: '', Code: '', Man: '', Tel: '', Address: '', Note: '' })
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  editId.value = row.id
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除供应商"${row.Supplier}"吗?`, '警告', { type: 'warning' })
    await supplierApi.delete(row.id)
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
      await supplierApi.update(editId.value, {
        Supplier: form.Supplier,
        Code: form.Code,
        Man: form.Man,
        Tel: form.Tel,
        Address: form.Address,
        Note: form.Note,
      })
      ElMessage.success('修改成功')
    } else {
      await supplierApi.create({
        Supplier: form.Supplier,
        Code: form.Code,
        Man: form.Man,
        Tel: form.Tel,
        Address: form.Address,
        Note: form.Note,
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
.supplier-page {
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