import { defineStore } from 'pinia'
import { ref } from 'vue'
import { authApi } from '@/api'

export interface Permission {
  id: number
  name: string
  code: string
  type: string
  parentId: number | null
  path: string | null
  icon: string | null
  sort: number
}

export interface MenuItem {
  id: number
  name: string
  code: string
  path: string | null
  icon: string | null
  sort: number
  children: MenuItem[]
}

export const usePermissionStore = defineStore('permission', () => {
  const permissions = ref<string[]>([])
  const menuList = ref<MenuItem[]>([])
  const isLoaded = ref(false)

  const hasPermission = (code: string): boolean => {
    if (permissions.value.includes('*')) return true
    return permissions.value.includes(code)
  }

  const hasAnyPermission = (codes: string[]): boolean => {
    if (permissions.value.includes('*')) return true
    return codes.some(code => permissions.value.includes(code))
  }

  const hasAllPermissions = (codes: string[]): boolean => {
    if (permissions.value.includes('*')) return true
    return codes.every(code => permissions.value.includes(code))
  }

  const fetchPermissions = async (): Promise<boolean> => {
    try {
      const user = await authApi.getProfile()
      permissions.value = user.permissions || []
      isLoaded.value = true
      return true
    } catch {
      permissions.value = []
      isLoaded.value = true
      return false
    }
  }

  const getMenuByPermissions = (allMenus: MenuItem[]): MenuItem[] => {
    const filterMenus = (menus: MenuItem[]): MenuItem[] => {
      return menus
        .map(menu => ({
          ...menu,
          children: menu.children && menu.children.length > 0 ? filterMenus(menu.children) : [],
        }))
        .filter(menu => {
          if (menu.children && menu.children.length > 0) {
            return menu.children.length > 0
          }
          if (menu.path) {
            return hasPermission(menu.code)
          }
          return false
        })
    }
    
    return filterMenus(allMenus)
  }

  const generateMenus = (allMenus: MenuItem[]): MenuItem[] => {
    if (permissions.value.includes('*')) {
      return allMenus
    }
    return getMenuByPermissions(allMenus)
  }

  const setPermissions = (perms: string[]) => {
    permissions.value = perms
    isLoaded.value = true
  }

  const clearPermissions = () => {
    permissions.value = []
    menuList.value = []
    isLoaded.value = false
  }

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
  }
})