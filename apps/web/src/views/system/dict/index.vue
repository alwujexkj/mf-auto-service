<template>
  <div class="dict-page">
    <el-row :gutter="16">
      <el-col :span="6">
        <el-card class="type-card">
          <template #header>
            <div class="card-header">
              <span>字典类型</span>
            </div>
          </template>
          <el-menu
            :default-active="currentType"
            @select="handleTypeSelect"
          >
            <el-menu-item v-for="item in dictTypes" :key="item.code" :index="item.code">
              <span>{{ item.name }}</span>
            </el-menu-item>
          </el-menu>
        </el-card>
      </el-col>
      <el-col :span="18">
        <el-card class="data-card">
          <template #header>
            <div class="card-header">
              <span>{{ currentTypeName }} - 字典项</span>
              <div class="header-actions">
                <el-button type="primary" :icon="Plus" @click="handleAdd">新增字典项</el-button>
              </div>
            </div>
          </template>

          <el-form :model="searchForm" inline class="search-form">
            <el-form-item>
              <el-input v-model="searchForm.keyword" placeholder="请输入关键词" clearable style="width: 200px" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
              <el-button :icon="Refresh" @click="handleReset">重置</el-button>
            </el-form-item>
          </el-form>

          <el-table :data="dataList" v-loading="loading" stripe style="width: 100%">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="name" label="名称" min-width="200" />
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
              @size-change="fetchData"
              @current-change="fetchData"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑字典项' : '新增字典项'" width="400px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="字典类型">
          <span>{{ currentTypeName }}</span>
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入名称" />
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
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

const loading = ref(false)
const dialogVisible = ref(false)
const editId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const API_BASE = 'http://localhost:3001/api/v1'

const currentType = ref('car_type')
const dictTypes = ref<{ code: string; name: string }[]>([])
const dataList = ref<any[]>([])
const searchForm = reactive({ keyword: '' })
const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

const form = reactive({ name: '' })

const rules: FormRules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
}

const currentTypeName = computed(() => {
  const type = dictTypes.value.find(t => t.code === currentType.value)
  return type ? type.name : ''
})

const fetchTypes = async () => {
  try {
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_BASE}/dict/types`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (data.code === 0) {
      dictTypes.value = data.data || []
    } else {
      ElMessage.error(data.message || '获取字典类型失败')
    }
  } catch {
    ElMessage.error('获取字典类型失败')
  }
}

const fetchData = async () => {
  if (!currentType.value) return
  
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const res = await fetch(
      `${API_BASE}/dict/items?type=${currentType.value}&keyword=${searchForm.keyword}&page=${pagination.page}&pageSize=${pagination.pageSize}`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
    const data = await res.json()
    if (data.code === 0) {
      dataList.value = data.data.items || []
      pagination.total = data.data.total || 0
    } else {
      ElMessage.error(data.message || '获取数据失败')
    }
  } catch {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleTypeSelect = (code: string) => {
  currentType.value = code
  pagination.page = 1
  searchForm.keyword = ''
  fetchData()
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  fetchData()
}

const handleAdd = () => {
  editId.value = null
  form.name = ''
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  editId.value = row.id
  form.name = row.name
  dialogVisible.value = true
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除"${row.name}"吗?`, '警告', { type: 'warning' })
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_BASE}/dict/items/${row.id}?type=${currentType.value}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (data.code === 0) {
      ElMessage.success('删除成功')
      fetchData()
    } else {
      ElMessage.error(data.message || '删除失败')
    }
  } catch {}
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return

  try {
    const token = localStorage.getItem('token')
    const url = editId.value
      ? `${API_BASE}/dict/items/${editId.value}`
      : `${API_BASE}/dict/items`
    const method = editId.value ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        type: currentType.value,
        name: form.name,
      }),
    })

    const data = await res.json()
    if (data.code === 0) {
      ElMessage.success(editId.value ? '修改成功' : '新增成功')
      dialogVisible.value = false
      fetchData()
    } else {
      ElMessage.error(data.message || '操作失败')
    }
  } catch {
    ElMessage.error('操作失败')
  }
}

onMounted(() => {
  fetchTypes().then(() => {
    fetchData()
  })
})
</script>

<style lang="scss" scoped>
.dict-page {
  .type-card {
    height: calc(100vh - 180px);
    overflow-y: auto;
    :deep(.el-card__body) { padding: 0; }
    :deep(.el-menu) {
      border-right: none;
      .el-menu-item {
        height: 48px;
        line-height: 48px;
      }
    }
  }
  .data-card {
    height: calc(100vh - 180px);
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      .header-actions { display: flex; gap: 8px; }
    }
    .search-form { margin-bottom: 16px; }
  }
  .pagination-wrapper { margin-top: 16px; display: flex; justify-content: flex-end; }
}
</style>