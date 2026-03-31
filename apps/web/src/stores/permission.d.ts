export interface Permission {
    id: number;
    name: string;
    code: string;
    type: string;
    parentId: number | null;
    path: string | null;
    icon: string | null;
    sort: number;
}
export interface MenuItem {
    id: number;
    name: string;
    code: string;
    path: string | null;
    icon: string | null;
    sort: number;
    children: MenuItem[];
}
export declare const usePermissionStore: import("pinia").StoreDefinition<"permission", Pick<{
    permissions: globalThis.Ref<string[], string[]>;
    menuList: globalThis.Ref<{
        id: number;
        name: string;
        code: string;
        path: string | null;
        icon: string | null;
        sort: number;
        children: /*elided*/ any[];
    }[], MenuItem[] | {
        id: number;
        name: string;
        code: string;
        path: string | null;
        icon: string | null;
        sort: number;
        children: /*elided*/ any[];
    }[]>;
    isLoaded: globalThis.Ref<boolean, boolean>;
    hasPermission: (code: string) => boolean;
    hasAnyPermission: (codes: string[]) => boolean;
    hasAllPermissions: (codes: string[]) => boolean;
    fetchPermissions: () => Promise<boolean>;
    generateMenus: (allMenus: MenuItem[]) => MenuItem[];
    setPermissions: (perms: string[]) => void;
    clearPermissions: () => void;
}, "permissions" | "menuList" | "isLoaded">, Pick<{
    permissions: globalThis.Ref<string[], string[]>;
    menuList: globalThis.Ref<{
        id: number;
        name: string;
        code: string;
        path: string | null;
        icon: string | null;
        sort: number;
        children: /*elided*/ any[];
    }[], MenuItem[] | {
        id: number;
        name: string;
        code: string;
        path: string | null;
        icon: string | null;
        sort: number;
        children: /*elided*/ any[];
    }[]>;
    isLoaded: globalThis.Ref<boolean, boolean>;
    hasPermission: (code: string) => boolean;
    hasAnyPermission: (codes: string[]) => boolean;
    hasAllPermissions: (codes: string[]) => boolean;
    fetchPermissions: () => Promise<boolean>;
    generateMenus: (allMenus: MenuItem[]) => MenuItem[];
    setPermissions: (perms: string[]) => void;
    clearPermissions: () => void;
}, never>, Pick<{
    permissions: globalThis.Ref<string[], string[]>;
    menuList: globalThis.Ref<{
        id: number;
        name: string;
        code: string;
        path: string | null;
        icon: string | null;
        sort: number;
        children: /*elided*/ any[];
    }[], MenuItem[] | {
        id: number;
        name: string;
        code: string;
        path: string | null;
        icon: string | null;
        sort: number;
        children: /*elided*/ any[];
    }[]>;
    isLoaded: globalThis.Ref<boolean, boolean>;
    hasPermission: (code: string) => boolean;
    hasAnyPermission: (codes: string[]) => boolean;
    hasAllPermissions: (codes: string[]) => boolean;
    fetchPermissions: () => Promise<boolean>;
    generateMenus: (allMenus: MenuItem[]) => MenuItem[];
    setPermissions: (perms: string[]) => void;
    clearPermissions: () => void;
}, "hasPermission" | "hasAnyPermission" | "hasAllPermissions" | "fetchPermissions" | "generateMenus" | "setPermissions" | "clearPermissions">>;
//# sourceMappingURL=permission.d.ts.map