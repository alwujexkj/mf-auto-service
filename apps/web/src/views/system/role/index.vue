<template>
  <div class="role-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="角色名称/编码" clearable style="width: 200px" />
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
          <span>角色列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">新增角色</el-button>
          </div>
        </div>
      </template>

      <el-table :data="roleList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="角色名称" width="150" />
        <el-table-column prop="code" label="角色编码" width="150" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)" v-if="row.id !== 1">编辑</el-button>
            <el-button type="primary" link size="small" @click="handlePermission(row)">权限</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)" v-if="row.id !== 1">删除</el-button>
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

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑角色' : '新增角色'" width="500px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色编码" prop="code">
          <el-input v-model="form.code" placeholder="请输入角色编码" :disabled="!!editId" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入描述" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="permDialogVisible" title="分配权限" width="600px">
      <div class="permission-list">
        <el-tree
          ref="permTreeRef"
          :data="permissionTree"
          :props="{ label: 'name', children: 'children' }"
          show-checkbox
          node-key="id"
          default-expand-all
          :check-strictly="false"
        />
      </div>
      <template #footer>
        <el-button @click="permDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handlePermSubmit">保存权限</el-button>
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
const permDialogVisible = ref(false)
const editId = ref<number | null>(null)
const formRef = ref<FormInstance>()
const permTreeRef = ref()

const searchForm = reactive({ keyword: '' })
const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
const roleList = ref<any[]>([])
const permissionList = ref<any[]>([])

const form = reactive({
  name: '',
  code: '',
  description: '',
  status: 1,
})

const currentRole = ref<any>(null)

const rules: FormRules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入角色编码', trigger: 'blur' }],
}

const API_BASE = 'http://localhost:3001/api/v1'

const permissionTree = computed(() => {
  const buildTree = (items: any[], parentId: number | null = null): any[] => {
    return items
      .filter(item => item.parentId === parentId)
      .map(item => ({
        ...item,
        children: buildTree(items, item.id),
      }))
  }
  return buildTree(permissionList.value)
})

const fetchData = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_BASE}/roles?keyword=${searchForm.keyword}&page=${pagination.page}&pageSize=${pagination.pageSize}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (data.code === 0) {
      roleList.value = data.data.items || []
      pagination.total = data.data.total || 0
    } else {
      ElMessage.error(data.message || '获取角色列表失败')
    }
  } catch {
    ElMessage.error('获取角色列表失败')
  } finally {
    loading.value = false
  }
}

const fetchPermissions = async () => {
  try {
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_BASE}/permissions`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (data.code === 0) {
      permissionList.value = data.data || []
    }
  } catch {
    console.error('Failed to fetch permissions')
  }
}

const handleSearch = () => { pagination.page = 1; fetchData() }
const handleReset = () => { searchForm.keyword = ''; fetchData() }

const handleAdd = () => {
  editId.value = null
  Object.assign(form, { name: '', code: '', description: '', status: 1 })
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  editId.value = row.id
  Object.assign(form, {
    name: row.name,
    code: row.code,
    description: row.description || '',
    status: row.status,
  })
  dialogVisible.value = true
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除角色"${row.name}"吗?`, '警告', { type: 'warning' })
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_BASE}/roles/${row.id}`, {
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

const handlePermission = async (row: any) => {
  currentRole.value = row
  
  try {
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_BASE}/roles/${row.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (data.code === 0 && data.data.permissions) {
      const permIds = data.data.permissions.map((p: any) => p.id)
      permDialogVisible.value = true
      setTimeout(() => {
        permTreeRef.value?.setCheckedKeys(permIds)
      }, 100)
    }
  } catch {
    ElMessage.error('获取角色权限失败')
  }
}

const handlePermSubmit = async () => {
  if (!currentRole.value) return
  
  const checkedKeys = permTreeRef.value?.getCheckedKeys() || []
  
  try {
    const token = localStorage.getItem('token')
    const res = await fetch(`${API_BASE}/roles/${currentRole.value.id}/permissions`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ permissionIds: checkedKeys }),
    })
    const data = await res.json()
    if (data.code === 0) {
      ElMessage.success('权限分配成功')
      permDialogVisible.value = false
    } else {
      ElMessage.error(data.message || '权限分配失败')
    }
  } catch {
    ElMessage.error('权限分配失败')
  }
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return
  
  try {
    const token = localStorage.getItem('token')
    const url = editId.value ? `${API_BASE}/roles/${editId.value}` : `${API_BASE}/roles`
    const method = editId.value ? 'PUT' : 'POST'
    
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    })
    
    const data = await res.json()
    if (data.code === 0) {
      ElMessage.success(editId.value ? '修改成功' : '创建成功')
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
  fetchData()
  fetchPermissions()
})
</script>

<style lang="scss" scoped>
.role-page {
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
  .permission-list {
    max-height: 400px;
    overflow-y: auto;
  }
}
</style>