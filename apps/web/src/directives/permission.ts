import type { Directive, DirectiveBinding } from 'vue'
import { usePermissionStore } from '@/stores/permission'

function checkPermission(el: HTMLElement, binding: DirectiveBinding) {
  const { value } = binding
  const permissionStore = usePermissionStore()
  
  if (!value) return
  
  const permissions = Array.isArray(value) ? value : [value]
  const hasPermission = permissionStore.hasAnyPermission(permissions)
  
  if (!hasPermission) {
    el.parentNode?.removeChild(el)
  }
}

export const permission: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    checkPermission(el, binding)
  },
  updated(el: HTMLElement, binding: DirectiveBinding) {
    checkPermission(el, binding)
  },
}

export const permissionAll: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    const { value } = binding
    const permissionStore = usePermissionStore()
    
    if (!value) return
    
    const permissions = Array.isArray(value) ? value : [value]
    const hasAllPermissions = permissionStore.hasAllPermissions(permissions)
    
    if (!hasAllPermissions) {
      el.parentNode?.removeChild(el)
    }
  },
}

export function setupPermissionDirectives(app: any) {
  app.directive('permission', permission)
  app.directive('permission-all', permissionAll)
}