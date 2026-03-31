<template>
  <div class="material-page">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="编码/名称/拼音" clearable style="width: 200px" />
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
          <span>配件档案列表</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">新增配件</el-button>
          </div>
        </div>
      </template>

      <el-table :data="materialList" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="Part_code" label="配件编码" width="100" fixed />
        <el-table-column prop="Descript" label="配件名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="Dw" label="单位" width="60" />
        <el-table-column label="库存" width="80">
          <template #default="{ row }">
            <el-tag :type="Number(row.Quantity) < 10 ? 'danger' : Number(row.Quantity) < 50 ? 'warning' : 'success'">
              {{ row.Quantity || 0 }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="进价" width="90">
          <template #default="{ row }">¥{{ Number(row.Buy_price || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="售价" width="90">
          <template #default="{ row }">¥{{ Number(row.Sell_price || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="primary" link size="small" @click="handleStock(row)">库存</el-button>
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

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑配件' : '新增配件'" width="550px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="配件编码" prop="partCode">
              <el-input v-model="form.partCode" placeholder="配件编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="配件名称" prop="name">
              <el-input v-model="form.name" placeholder="配件名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="单位" prop="unit">
              <el-select v-model="form.unit" placeholder="请选择" style="width: 100%">
                <el-option label="个" value="个" />
                <el-option label="件" value="件" />
                <el-option label="套" value="套" />
                <el-option label="桶" value="桶" />
                <el-option label="瓶" value="瓶" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="进价" prop="buyPrice">
              <el-input-number v-model="form.buyPrice" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="售价" prop="sellPrice">
              <el-input-number v-model="form.sellPrice" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="拼音码" prop="pinyin">
              <el-input v-model="form.pinyin" placeholder="拼音首字母" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="stockDialogVisible" title="库存调整" width="400px">
      <el-form :model="stockForm" label-width="80px">
        <el-form-item label="配件名称">
          <span>{{ currentMaterial?.Descript }}</span>
        </el-form-item>
        <el-form-item label="当前库存">
          <span>{{ currentMaterial?.Quantity }} {{ currentMaterial?.Dw }}</span>
        </el-form-item>
        <el-form-item label="调整类型">
          <el-radio-group v-model="stockForm.type">
            <el-radio value="in">入库</el-radio>
            <el-radio value="out">出库</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="调整数量">
          <el-input-number v-model="stockForm.quantity" :min="1" style="width: 200px" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="stockDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleStockSubmit">确认调整</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { materialApi } from '@/api'

const loading = ref(false)
const dialogVisible = ref(false)
const stockDialogVisible = ref(false)
const editId = ref<number | null>(null)
const formRef = ref<FormInstance>()
const currentMaterial = ref<any>(null)

const searchForm = reactive({ keyword: '' })

const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
const materialList = ref<any[]>([])

const form = reactive({
  partCode: '',
  name: '',
  unit: '个',
  pinyin: '',
  buyPrice: 0,
  sellPrice: 0,
})

const stockForm = reactive({ type: 'in' as 'in' | 'out', quantity: 1 })

const rules: FormRules = {
  partCode: [{ required: true, message: '请输入配件编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入配件名称', trigger: 'blur' }],
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await materialApi.getList({
      keyword: searchForm.keyword || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
    materialList.value = (res as any).items || []
    pagination.total = (res as any).total || 0
  } catch (error) {
    ElMessage.error('获取配件列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { pagination.page = 1; fetchData() }
const handleReset = () => { searchForm.keyword = ''; fetchData() }

const handleAdd = () => {
  editId.value = null
  Object.assign(form, { partCode: '', name: '', unit: '个', pinyin: '', buyPrice: 0, sellPrice: 0 })
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  editId.value = row.id
  Object.assign(form, {
    partCode: row.Part_code,
    name: row.Descript,
    unit: row.Dw || '个',
    pinyin: row.Pinyin || '',
    buyPrice: Number(row.Buy_price) || 0,
    sellPrice: Number(row.Sell_price) || 0,
  })
  dialogVisible.value = true
}

const handleStock = (row: any) => {
  currentMaterial.value = row
  stockForm.type = 'in'
  stockForm.quantity = 1
  stockDialogVisible.value = true
}

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除配件"${row.Descript}"吗?`, '警告', { type: 'warning' })
    await materialApi.delete(row.N)
    ElMessage.success('删除成功')
    fetchData()
  } catch {}
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return
  
  try {
    if (editId.value) {
      await materialApi.update(editId.value, {
        PartCode: form.partCode,
        Descript: form.name,
        Dw: form.unit,
        PriceBuy: form.buyPrice,
        PriceSell: form.sellPrice,
      })
      ElMessage.success('修改成功')
    } else {
      await materialApi.create({
        PartCode: form.partCode,
        Descript: form.name,
        Dw: form.unit,
        PriceBuy: form.buyPrice,
        PriceSell: form.sellPrice,
        Quantity: 0,
      })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleStockSubmit = async () => {
  if (!currentMaterial.value) return
  try {
    const res = await fetch(`http://localhost:3001/api/v1/materials/${currentMaterial.value.N}/stock`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: stockForm.type, quantity: stockForm.quantity }),
    })
    const data = await res.json()
    if (data.code === 0) {
      ElMessage.success(`${stockForm.type === 'in' ? '入库' : '出库'}${stockForm.quantity}${currentMaterial.value.Dw}成功`)
      stockDialogVisible.value = false
      fetchData()
    } else {
      ElMessage.error(data.message || '操作失败')
    }
  } catch {
    ElMessage.error('操作失败')
  }
}

onMounted(() => fetchData())
</script>

<style lang="scss" scoped>
.material-page {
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
}
</style>