import { defineStore } from 'pinia';
import { ref } from 'vue';
import { authApi } from '@/api';
export const usePermissionStore = defineStore('permission', () => {
    const permissions = ref([]);
    const menuList = ref([]);
    const isLoaded = ref(false);
    const hasPermission = (code) => {
        if (permissions.value.includes('*'))
            return true;
        return permissions.value.includes(code);
    };
    const hasAnyPermission = (codes) => {
        if (permissions.value.includes('*'))
            return true;
        return codes.some(code => permissions.value.includes(code));
    };
    const hasAllPermissions = (codes) => {
        if (permissions.value.includes('*'))
            return true;
        return codes.every(code => permissions.value.includes(code));
    };
    const fetchPermissions = async () => {
        try {
            const user = await authApi.getProfile();
            permissions.value = user.permissions || [];
            return true;
        }
        catch {
            permissions.value = [];
            return false;
        }
    };
    const getMenuByPermissions = (allMenus) => {
        const filterMenus = (menus) => {
            return menus
                .filter(menu => {
                if (menu.children && menu.children.length > 0) {
                    return true;
                }
                return hasPermission(menu.code);
            })
                .map(menu => ({
                ...menu,
                children: menu.children ? filterMenus(menu.children) : [],
            }))
                .filter(menu => {
                if (menu.children && menu.children.length > 0) {
                    return true;
                }
                if (menu.path) {
                    return hasPermission(menu.code);
                }
                return false;
            });
        };
        return filterMenus(allMenus);
    };
    const generateMenus = (allMenus) => {
        if (permissions.value.includes('*')) {
            return allMenus;
        }
        return getMenuByPermissions(allMenus);
    };
    const setPermissions = (perms) => {
        permissions.value = perms;
        isLoaded.value = true;
    };
    const clearPermissions = () => {
        permissions.value = [];
        menuList.value = [];
        isLoaded.value = false;
    };
    return {
        permissions,
        menuList,
        isLoaded,
        hasPermission,
        hasAnyPermission,
        hasAllPermissions,
        fetchPermissions,
        generateMenus,
        setPermissions,
        clearPermissions,
    };
});
//# sourceMappingURL=permission.js.map