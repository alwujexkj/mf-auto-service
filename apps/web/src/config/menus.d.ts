import type { MenuItem } from '@/stores/permission';
export declare const ALL_MENUS: MenuItem[];
export declare const DEFAULT_PERMISSIONS: ({
    id: number;
    name: string;
    code: string;
    type: string;
    parentId: null;
    path: string;
    icon: string;
    sort: number;
} | {
    id: number;
    name: string;
    code: string;
    type: string;
    parentId: number;
    path: string;
    icon: null;
    sort: number;
})[];
export declare function getParentMenus(): {
    id: number;
    name: string;
    code: string;
}[];
//# sourceMappingURL=menus.d.ts.map