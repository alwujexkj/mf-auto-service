/// <reference types="../../../../node_modules/.vue-global-types/vue_3.5_0_0_0.d.ts" />
import { ref, reactive, onMounted, computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Search, Refresh, Plus } from '@element-plus/icons-vue';
const loading = ref(false);
const dialogVisible = ref(false);
const permDialogVisible = ref(false);
const editId = ref(null);
const formRef = ref();
const permTreeRef = ref();
const searchForm = reactive({ keyword: '' });
const pagination = reactive({ page: 1, pageSize: 20, total: 0 });
const roleList = ref([]);
const permissionList = ref([]);
const form = reactive({
    name: '',
    code: '',
    description: '',
    status: 1,
});
const currentRole = ref(null);
const rules = {
    name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
    code: [{ required: true, message: '请输入角色编码', trigger: 'blur' }],
};
const API_BASE = 'http://localhost:3001/api/v1';
const permissionTree = computed(() => {
    const buildTree = (items, parentId = null) => {
        return items
            .filter(item => item.parentId === parentId)
            .map(item => ({
            ...item,
            children: buildTree(items, item.id),
        }));
    };
    return buildTree(permissionList.value);
});
const fetchData = async () => {
    loading.value = true;
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE}/roles?keyword=${searchForm.keyword}&page=${pagination.page}&pageSize=${pagination.pageSize}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.code === 0) {
            roleList.value = data.data.items || [];
            pagination.total = data.data.total || 0;
        }
        else {
            ElMessage.error(data.message || '获取角色列表失败');
        }
    }
    catch {
        ElMessage.error('获取角色列表失败');
    }
    finally {
        loading.value = false;
    }
};
const fetchPermissions = async () => {
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE}/permissions`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.code === 0) {
            permissionList.value = data.data || [];
        }
    }
    catch {
        console.error('Failed to fetch permissions');
    }
};
const handleSearch = () => { pagination.page = 1; fetchData(); };
const handleReset = () => { searchForm.keyword = ''; fetchData(); };
const handleAdd = () => {
    editId.value = null;
    Object.assign(form, { name: '', code: '', description: '', status: 1 });
    dialogVisible.value = true;
};
const handleEdit = (row) => {
    editId.value = row.id;
    Object.assign(form, {
        name: row.name,
        code: row.code,
        description: row.description || '',
        status: row.status,
    });
    dialogVisible.value = true;
};
const handleDelete = async (row) => {
    try {
        await ElMessageBox.confirm(`确定要删除角色"${row.name}"吗?`, '警告', { type: 'warning' });
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE}/roles/${row.id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.code === 0) {
            ElMessage.success('删除成功');
            fetchData();
        }
        else {
            ElMessage.error(data.message || '删除失败');
        }
    }
    catch { }
};
const handlePermission = async (row) => {
    currentRole.value = row;
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE}/roles/${row.id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.code === 0 && data.data.permissions) {
            const permIds = data.data.permissions.map((p) => p.id);
            permDialogVisible.value = true;
            setTimeout(() => {
                permTreeRef.value?.setCheckedKeys(permIds);
            }, 100);
        }
    }
    catch {
        ElMessage.error('获取角色权限失败');
    }
};
const handlePermSubmit = async () => {
    if (!currentRole.value)
        return;
    const checkedKeys = permTreeRef.value?.getCheckedKeys() || [];
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE}/roles/${currentRole.value.id}/permissions`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ permissionIds: checkedKeys }),
        });
        const data = await res.json();
        if (data.code === 0) {
            ElMessage.success('权限分配成功');
            permDialogVisible.value = false;
        }
        else {
            ElMessage.error(data.message || '权限分配失败');
        }
    }
    catch {
        ElMessage.error('权限分配失败');
    }
};
const handleSubmit = async () => {
    const valid = await formRef.value?.validate();
    if (!valid)
        return;
    try {
        const token = localStorage.getItem('token');
        const url = editId.value ? `${API_BASE}/roles/${editId.value}` : `${API_BASE}/roles`;
        const method = editId.value ? 'PUT' : 'POST';
        const res = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(form),
        });
        const data = await res.json();
        if (data.code === 0) {
            ElMessage.success(editId.value ? '修改成功' : '创建成功');
            dialogVisible.value = false;
            fetchData();
        }
        else {
            ElMessage.error(data.message || '操作失败');
        }
    }
    catch {
        ElMessage.error('操作失败');
    }
};
onMounted(() => {
    fetchData();
    fetchPermissions();
});
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "role-page" },
});
const __VLS_0 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({
    ...{ class: "search-card" },
}));
const __VLS_2 = __VLS_1({
    ...{ class: "search-card" },
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
__VLS_3.slots.default;
const __VLS_4 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_5 = __VLS_asFunctionalComponent(__VLS_4, new __VLS_4({
    model: (__VLS_ctx.searchForm),
    inline: true,
}));
const __VLS_6 = __VLS_5({
    model: (__VLS_ctx.searchForm),
    inline: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_5));
__VLS_7.slots.default;
const __VLS_8 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_9 = __VLS_asFunctionalComponent(__VLS_8, new __VLS_8({
    label: "关键词",
}));
const __VLS_10 = __VLS_9({
    label: "关键词",
}, ...__VLS_functionalComponentArgsRest(__VLS_9));
__VLS_11.slots.default;
const __VLS_12 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_13 = __VLS_asFunctionalComponent(__VLS_12, new __VLS_12({
    modelValue: (__VLS_ctx.searchForm.keyword),
    placeholder: "角色名称/编码",
    clearable: true,
    ...{ style: {} },
}));
const __VLS_14 = __VLS_13({
    modelValue: (__VLS_ctx.searchForm.keyword),
    placeholder: "角色名称/编码",
    clearable: true,
    ...{ style: {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_13));
var __VLS_11;
const __VLS_16 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_17 = __VLS_asFunctionalComponent(__VLS_16, new __VLS_16({}));
const __VLS_18 = __VLS_17({}, ...__VLS_functionalComponentArgsRest(__VLS_17));
__VLS_19.slots.default;
const __VLS_20 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_21 = __VLS_asFunctionalComponent(__VLS_20, new __VLS_20({
    ...{ 'onClick': {} },
    type: "primary",
    icon: (__VLS_ctx.Search),
}));
const __VLS_22 = __VLS_21({
    ...{ 'onClick': {} },
    type: "primary",
    icon: (__VLS_ctx.Search),
}, ...__VLS_functionalComponentArgsRest(__VLS_21));
let __VLS_24;
let __VLS_25;
let __VLS_26;
const __VLS_27 = {
    onClick: (__VLS_ctx.handleSearch)
};
__VLS_23.slots.default;
var __VLS_23;
const __VLS_28 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_29 = __VLS_asFunctionalComponent(__VLS_28, new __VLS_28({
    ...{ 'onClick': {} },
    icon: (__VLS_ctx.Refresh),
}));
const __VLS_30 = __VLS_29({
    ...{ 'onClick': {} },
    icon: (__VLS_ctx.Refresh),
}, ...__VLS_functionalComponentArgsRest(__VLS_29));
let __VLS_32;
let __VLS_33;
let __VLS_34;
const __VLS_35 = {
    onClick: (__VLS_ctx.handleReset)
};
__VLS_31.slots.default;
var __VLS_31;
var __VLS_19;
var __VLS_7;
var __VLS_3;
const __VLS_36 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_37 = __VLS_asFunctionalComponent(__VLS_36, new __VLS_36({
    ...{ class: "table-card" },
}));
const __VLS_38 = __VLS_37({
    ...{ class: "table-card" },
}, ...__VLS_functionalComponentArgsRest(__VLS_37));
__VLS_39.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_39.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "card-header" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "header-actions" },
    });
    const __VLS_40 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_41 = __VLS_asFunctionalComponent(__VLS_40, new __VLS_40({
        ...{ 'onClick': {} },
        type: "primary",
        icon: (__VLS_ctx.Plus),
    }));
    const __VLS_42 = __VLS_41({
        ...{ 'onClick': {} },
        type: "primary",
        icon: (__VLS_ctx.Plus),
    }, ...__VLS_functionalComponentArgsRest(__VLS_41));
    let __VLS_44;
    let __VLS_45;
    let __VLS_46;
    const __VLS_47 = {
        onClick: (__VLS_ctx.handleAdd)
    };
    __VLS_43.slots.default;
    var __VLS_43;
}
const __VLS_48 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_49 = __VLS_asFunctionalComponent(__VLS_48, new __VLS_48({
    data: (__VLS_ctx.roleList),
    stripe: true,
    ...{ style: {} },
}));
const __VLS_50 = __VLS_49({
    data: (__VLS_ctx.roleList),
    stripe: true,
    ...{ style: {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_49));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.loading) }, null, null);
__VLS_51.slots.default;
const __VLS_52 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_53 = __VLS_asFunctionalComponent(__VLS_52, new __VLS_52({
    prop: "id",
    label: "ID",
    width: "60",
}));
const __VLS_54 = __VLS_53({
    prop: "id",
    label: "ID",
    width: "60",
}, ...__VLS_functionalComponentArgsRest(__VLS_53));
const __VLS_56 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_57 = __VLS_asFunctionalComponent(__VLS_56, new __VLS_56({
    prop: "name",
    label: "角色名称",
    width: "150",
}));
const __VLS_58 = __VLS_57({
    prop: "name",
    label: "角色名称",
    width: "150",
}, ...__VLS_functionalComponentArgsRest(__VLS_57));
const __VLS_60 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_61 = __VLS_asFunctionalComponent(__VLS_60, new __VLS_60({
    prop: "code",
    label: "角色编码",
    width: "150",
}));
const __VLS_62 = __VLS_61({
    prop: "code",
    label: "角色编码",
    width: "150",
}, ...__VLS_functionalComponentArgsRest(__VLS_61));
const __VLS_64 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_65 = __VLS_asFunctionalComponent(__VLS_64, new __VLS_64({
    prop: "description",
    label: "描述",
    minWidth: "200",
    showOverflowTooltip: true,
}));
const __VLS_66 = __VLS_65({
    prop: "description",
    label: "描述",
    minWidth: "200",
    showOverflowTooltip: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_65));
const __VLS_68 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_69 = __VLS_asFunctionalComponent(__VLS_68, new __VLS_68({
    label: "状态",
    width: "80",
}));
const __VLS_70 = __VLS_69({
    label: "状态",
    width: "80",
}, ...__VLS_functionalComponentArgsRest(__VLS_69));
__VLS_71.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_71.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    const __VLS_72 = {}.ElTag;
    /** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
    // @ts-ignore
    const __VLS_73 = __VLS_asFunctionalComponent(__VLS_72, new __VLS_72({
        type: (row.status === 1 ? 'success' : 'danger'),
    }));
    const __VLS_74 = __VLS_73({
        type: (row.status === 1 ? 'success' : 'danger'),
    }, ...__VLS_functionalComponentArgsRest(__VLS_73));
    __VLS_75.slots.default;
    (row.status === 1 ? '启用' : '禁用');
    var __VLS_75;
}
var __VLS_71;
const __VLS_76 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_77 = __VLS_asFunctionalComponent(__VLS_76, new __VLS_76({
    label: "操作",
    width: "200",
    fixed: "right",
}));
const __VLS_78 = __VLS_77({
    label: "操作",
    width: "200",
    fixed: "right",
}, ...__VLS_functionalComponentArgsRest(__VLS_77));
__VLS_79.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_79.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    if (row.id !== 1) {
        const __VLS_80 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_81 = __VLS_asFunctionalComponent(__VLS_80, new __VLS_80({
            ...{ 'onClick': {} },
            type: "primary",
            link: true,
            size: "small",
        }));
        const __VLS_82 = __VLS_81({
            ...{ 'onClick': {} },
            type: "primary",
            link: true,
            size: "small",
        }, ...__VLS_functionalComponentArgsRest(__VLS_81));
        let __VLS_84;
        let __VLS_85;
        let __VLS_86;
        const __VLS_87 = {
            onClick: (...[$event]) => {
                if (!(row.id !== 1))
                    return;
                __VLS_ctx.handleEdit(row);
            }
        };
        __VLS_83.slots.default;
        var __VLS_83;
    }
    const __VLS_88 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_89 = __VLS_asFunctionalComponent(__VLS_88, new __VLS_88({
        ...{ 'onClick': {} },
        type: "primary",
        link: true,
        size: "small",
    }));
    const __VLS_90 = __VLS_89({
        ...{ 'onClick': {} },
        type: "primary",
        link: true,
        size: "small",
    }, ...__VLS_functionalComponentArgsRest(__VLS_89));
    let __VLS_92;
    let __VLS_93;
    let __VLS_94;
    const __VLS_95 = {
        onClick: (...[$event]) => {
            __VLS_ctx.handlePermission(row);
        }
    };
    __VLS_91.slots.default;
    var __VLS_91;
    if (row.id !== 1) {
        const __VLS_96 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_97 = __VLS_asFunctionalComponent(__VLS_96, new __VLS_96({
            ...{ 'onClick': {} },
            type: "danger",
            link: true,
            size: "small",
        }));
        const __VLS_98 = __VLS_97({
            ...{ 'onClick': {} },
            type: "danger",
            link: true,
            size: "small",
        }, ...__VLS_functionalComponentArgsRest(__VLS_97));
        let __VLS_100;
        let __VLS_101;
        let __VLS_102;
        const __VLS_103 = {
            onClick: (...[$event]) => {
                if (!(row.id !== 1))
                    return;
                __VLS_ctx.handleDelete(row);
            }
        };
        __VLS_99.slots.default;
        var __VLS_99;
    }
}
var __VLS_79;
var __VLS_51;
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "pagination-wrapper" },
});
const __VLS_104 = {}.ElPagination;
/** @type {[typeof __VLS_components.ElPagination, typeof __VLS_components.elPagination, ]} */ ;
// @ts-ignore
const __VLS_105 = __VLS_asFunctionalComponent(__VLS_104, new __VLS_104({
    ...{ 'onSizeChange': {} },
    ...{ 'onCurrentChange': {} },
    currentPage: (__VLS_ctx.pagination.page),
    pageSize: (__VLS_ctx.pagination.pageSize),
    pageSizes: ([10, 20, 50, 100]),
    total: (__VLS_ctx.pagination.total),
    layout: "total, sizes, prev, pager, next, jumper",
}));
const __VLS_106 = __VLS_105({
    ...{ 'onSizeChange': {} },
    ...{ 'onCurrentChange': {} },
    currentPage: (__VLS_ctx.pagination.page),
    pageSize: (__VLS_ctx.pagination.pageSize),
    pageSizes: ([10, 20, 50, 100]),
    total: (__VLS_ctx.pagination.total),
    layout: "total, sizes, prev, pager, next, jumper",
}, ...__VLS_functionalComponentArgsRest(__VLS_105));
let __VLS_108;
let __VLS_109;
let __VLS_110;
const __VLS_111 = {
    onSizeChange: (__VLS_ctx.fetchData)
};
const __VLS_112 = {
    onCurrentChange: (__VLS_ctx.fetchData)
};
var __VLS_107;
var __VLS_39;
const __VLS_113 = {}.ElDialog;
/** @type {[typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, ]} */ ;
// @ts-ignore
const __VLS_114 = __VLS_asFunctionalComponent(__VLS_113, new __VLS_113({
    modelValue: (__VLS_ctx.dialogVisible),
    title: (__VLS_ctx.editId ? '编辑角色' : '新增角色'),
    width: "500px",
    destroyOnClose: true,
}));
const __VLS_115 = __VLS_114({
    modelValue: (__VLS_ctx.dialogVisible),
    title: (__VLS_ctx.editId ? '编辑角色' : '新增角色'),
    width: "500px",
    destroyOnClose: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_114));
__VLS_116.slots.default;
const __VLS_117 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_118 = __VLS_asFunctionalComponent(__VLS_117, new __VLS_117({
    ref: "formRef",
    model: (__VLS_ctx.form),
    rules: (__VLS_ctx.rules),
    labelWidth: "90px",
}));
const __VLS_119 = __VLS_118({
    ref: "formRef",
    model: (__VLS_ctx.form),
    rules: (__VLS_ctx.rules),
    labelWidth: "90px",
}, ...__VLS_functionalComponentArgsRest(__VLS_118));
/** @type {typeof __VLS_ctx.formRef} */ ;
var __VLS_121 = {};
__VLS_120.slots.default;
const __VLS_123 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_124 = __VLS_asFunctionalComponent(__VLS_123, new __VLS_123({
    label: "角色名称",
    prop: "name",
}));
const __VLS_125 = __VLS_124({
    label: "角色名称",
    prop: "name",
}, ...__VLS_functionalComponentArgsRest(__VLS_124));
__VLS_126.slots.default;
const __VLS_127 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_128 = __VLS_asFunctionalComponent(__VLS_127, new __VLS_127({
    modelValue: (__VLS_ctx.form.name),
    placeholder: "请输入角色名称",
}));
const __VLS_129 = __VLS_128({
    modelValue: (__VLS_ctx.form.name),
    placeholder: "请输入角色名称",
}, ...__VLS_functionalComponentArgsRest(__VLS_128));
var __VLS_126;
const __VLS_131 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_132 = __VLS_asFunctionalComponent(__VLS_131, new __VLS_131({
    label: "角色编码",
    prop: "code",
}));
const __VLS_133 = __VLS_132({
    label: "角色编码",
    prop: "code",
}, ...__VLS_functionalComponentArgsRest(__VLS_132));
__VLS_134.slots.default;
const __VLS_135 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_136 = __VLS_asFunctionalComponent(__VLS_135, new __VLS_135({
    modelValue: (__VLS_ctx.form.code),
    placeholder: "请输入角色编码",
    disabled: (!!__VLS_ctx.editId),
}));
const __VLS_137 = __VLS_136({
    modelValue: (__VLS_ctx.form.code),
    placeholder: "请输入角色编码",
    disabled: (!!__VLS_ctx.editId),
}, ...__VLS_functionalComponentArgsRest(__VLS_136));
var __VLS_134;
const __VLS_139 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_140 = __VLS_asFunctionalComponent(__VLS_139, new __VLS_139({
    label: "描述",
    prop: "description",
}));
const __VLS_141 = __VLS_140({
    label: "描述",
    prop: "description",
}, ...__VLS_functionalComponentArgsRest(__VLS_140));
__VLS_142.slots.default;
const __VLS_143 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_144 = __VLS_asFunctionalComponent(__VLS_143, new __VLS_143({
    modelValue: (__VLS_ctx.form.description),
    type: "textarea",
    rows: (3),
    placeholder: "请输入描述",
}));
const __VLS_145 = __VLS_144({
    modelValue: (__VLS_ctx.form.description),
    type: "textarea",
    rows: (3),
    placeholder: "请输入描述",
}, ...__VLS_functionalComponentArgsRest(__VLS_144));
var __VLS_142;
const __VLS_147 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_148 = __VLS_asFunctionalComponent(__VLS_147, new __VLS_147({
    label: "状态",
    prop: "status",
}));
const __VLS_149 = __VLS_148({
    label: "状态",
    prop: "status",
}, ...__VLS_functionalComponentArgsRest(__VLS_148));
__VLS_150.slots.default;
const __VLS_151 = {}.ElRadioGroup;
/** @type {[typeof __VLS_components.ElRadioGroup, typeof __VLS_components.elRadioGroup, typeof __VLS_components.ElRadioGroup, typeof __VLS_components.elRadioGroup, ]} */ ;
// @ts-ignore
const __VLS_152 = __VLS_asFunctionalComponent(__VLS_151, new __VLS_151({
    modelValue: (__VLS_ctx.form.status),
}));
const __VLS_153 = __VLS_152({
    modelValue: (__VLS_ctx.form.status),
}, ...__VLS_functionalComponentArgsRest(__VLS_152));
__VLS_154.slots.default;
const __VLS_155 = {}.ElRadio;
/** @type {[typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, ]} */ ;
// @ts-ignore
const __VLS_156 = __VLS_asFunctionalComponent(__VLS_155, new __VLS_155({
    value: (1),
}));
const __VLS_157 = __VLS_156({
    value: (1),
}, ...__VLS_functionalComponentArgsRest(__VLS_156));
__VLS_158.slots.default;
var __VLS_158;
const __VLS_159 = {}.ElRadio;
/** @type {[typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, ]} */ ;
// @ts-ignore
const __VLS_160 = __VLS_asFunctionalComponent(__VLS_159, new __VLS_159({
    value: (0),
}));
const __VLS_161 = __VLS_160({
    value: (0),
}, ...__VLS_functionalComponentArgsRest(__VLS_160));
__VLS_162.slots.default;
var __VLS_162;
var __VLS_154;
var __VLS_150;
var __VLS_120;
{
    const { footer: __VLS_thisSlot } = __VLS_116.slots;
    const __VLS_163 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_164 = __VLS_asFunctionalComponent(__VLS_163, new __VLS_163({
        ...{ 'onClick': {} },
    }));
    const __VLS_165 = __VLS_164({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_164));
    let __VLS_167;
    let __VLS_168;
    let __VLS_169;
    const __VLS_170 = {
        onClick: (...[$event]) => {
            __VLS_ctx.dialogVisible = false;
        }
    };
    __VLS_166.slots.default;
    var __VLS_166;
    const __VLS_171 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_172 = __VLS_asFunctionalComponent(__VLS_171, new __VLS_171({
        ...{ 'onClick': {} },
        type: "primary",
    }));
    const __VLS_173 = __VLS_172({
        ...{ 'onClick': {} },
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_172));
    let __VLS_175;
    let __VLS_176;
    let __VLS_177;
    const __VLS_178 = {
        onClick: (__VLS_ctx.handleSubmit)
    };
    __VLS_174.slots.default;
    var __VLS_174;
}
var __VLS_116;
const __VLS_179 = {}.ElDialog;
/** @type {[typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, ]} */ ;
// @ts-ignore
const __VLS_180 = __VLS_asFunctionalComponent(__VLS_179, new __VLS_179({
    modelValue: (__VLS_ctx.permDialogVisible),
    title: "分配权限",
    width: "600px",
}));
const __VLS_181 = __VLS_180({
    modelValue: (__VLS_ctx.permDialogVisible),
    title: "分配权限",
    width: "600px",
}, ...__VLS_functionalComponentArgsRest(__VLS_180));
__VLS_182.slots.default;
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "permission-list" },
});
const __VLS_183 = {}.ElTree;
/** @type {[typeof __VLS_components.ElTree, typeof __VLS_components.elTree, ]} */ ;
// @ts-ignore
const __VLS_184 = __VLS_asFunctionalComponent(__VLS_183, new __VLS_183({
    ref: "permTreeRef",
    data: (__VLS_ctx.permissionTree),
    props: ({ label: 'name', children: 'children' }),
    showCheckbox: true,
    nodeKey: "id",
    defaultExpandAll: true,
    checkStrictly: (false),
}));
const __VLS_185 = __VLS_184({
    ref: "permTreeRef",
    data: (__VLS_ctx.permissionTree),
    props: ({ label: 'name', children: 'children' }),
    showCheckbox: true,
    nodeKey: "id",
    defaultExpandAll: true,
    checkStrictly: (false),
}, ...__VLS_functionalComponentArgsRest(__VLS_184));
/** @type {typeof __VLS_ctx.permTreeRef} */ ;
var __VLS_187 = {};
var __VLS_186;
{
    const { footer: __VLS_thisSlot } = __VLS_182.slots;
    const __VLS_189 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_190 = __VLS_asFunctionalComponent(__VLS_189, new __VLS_189({
        ...{ 'onClick': {} },
    }));
    const __VLS_191 = __VLS_190({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_190));
    let __VLS_193;
    let __VLS_194;
    let __VLS_195;
    const __VLS_196 = {
        onClick: (...[$event]) => {
            __VLS_ctx.permDialogVisible = false;
        }
    };
    __VLS_192.slots.default;
    var __VLS_192;
    const __VLS_197 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_198 = __VLS_asFunctionalComponent(__VLS_197, new __VLS_197({
        ...{ 'onClick': {} },
        type: "primary",
    }));
    const __VLS_199 = __VLS_198({
        ...{ 'onClick': {} },
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_198));
    let __VLS_201;
    let __VLS_202;
    let __VLS_203;
    const __VLS_204 = {
        onClick: (__VLS_ctx.handlePermSubmit)
    };
    __VLS_200.slots.default;
    var __VLS_200;
}
var __VLS_182;
/** @type {__VLS_StyleScopedClasses['role-page']} */ ;
/** @type {__VLS_StyleScopedClasses['search-card']} */ ;
/** @type {__VLS_StyleScopedClasses['table-card']} */ ;
/** @type {__VLS_StyleScopedClasses['card-header']} */ ;
/** @type {__VLS_StyleScopedClasses['header-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['pagination-wrapper']} */ ;
/** @type {__VLS_StyleScopedClasses['permission-list']} */ ;
// @ts-ignore
var __VLS_122 = __VLS_121, __VLS_188 = __VLS_187;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            Search: Search,
            Refresh: Refresh,
            Plus: Plus,
            loading: loading,
            dialogVisible: dialogVisible,
            permDialogVisible: permDialogVisible,
            editId: editId,
            formRef: formRef,
            permTreeRef: permTreeRef,
            searchForm: searchForm,
            pagination: pagination,
            roleList: roleList,
            form: form,
            rules: rules,
            permissionTree: permissionTree,
            fetchData: fetchData,
            handleSearch: handleSearch,
            handleReset: handleReset,
            handleAdd: handleAdd,
            handleEdit: handleEdit,
            handleDelete: handleDelete,
            handlePermission: handlePermission,
            handlePermSubmit: handlePermSubmit,
            handleSubmit: handleSubmit,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
//# sourceMappingURL=index.vue.js.map