import type { UserInfo } from '@/api';
export declare const useUserStore: import("pinia").StoreDefinition<"user", Pick<{
    token: globalThis.Ref<string | null, string | null>;
    userInfo: globalThis.Ref<{
        id: number;
        username: string;
        name: string;
        phone?: string | undefined;
        email?: string | undefined;
        department?: string | undefined;
        roles: string[];
        permissions: string[];
    } | null, UserInfo | {
        id: number;
        username: string;
        name: string;
        phone?: string | undefined;
        email?: string | undefined;
        department?: string | undefined;
        roles: string[];
        permissions: string[];
    } | null>;
    setToken: (newToken: string) => void;
    setUserInfo: (info: UserInfo) => void;
    logout: () => void;
}, "token" | "userInfo">, Pick<{
    token: globalThis.Ref<string | null, string | null>;
    userInfo: globalThis.Ref<{
        id: number;
        username: string;
        name: string;
        phone?: string | undefined;
        email?: string | undefined;
        department?: string | undefined;
        roles: string[];
        permissions: string[];
    } | null, UserInfo | {
        id: number;
        username: string;
        name: string;
        phone?: string | undefined;
        email?: string | undefined;
        department?: string | undefined;
        roles: string[];
        permissions: string[];
    } | null>;
    setToken: (newToken: string) => void;
    setUserInfo: (info: UserInfo) => void;
    logout: () => void;
}, never>, Pick<{
    token: globalThis.Ref<string | null, string | null>;
    userInfo: globalThis.Ref<{
        id: number;
        username: string;
        name: string;
        phone?: string | undefined;
        email?: string | undefined;
        department?: string | undefined;
        roles: string[];
        permissions: string[];
    } | null, UserInfo | {
        id: number;
        username: string;
        name: string;
        phone?: string | undefined;
        email?: string | undefined;
        department?: string | undefined;
        roles: string[];
        permissions: string[];
    } | null>;
    setToken: (newToken: string) => void;
    setUserInfo: (info: UserInfo) => void;
    logout: () => void;
}, "setToken" | "setUserInfo" | "logout">>;
//# sourceMappingURL=user.d.ts.map