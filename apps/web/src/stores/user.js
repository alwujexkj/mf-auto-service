import { defineStore } from 'pinia';
import { ref } from 'vue';
export const useUserStore = defineStore('user', () => {
    const token = ref(localStorage.getItem('token'));
    const userInfo = ref(null);
    const setToken = (newToken) => {
        token.value = newToken;
        localStorage.setItem('token', newToken);
    };
    const setUserInfo = (info) => {
        userInfo.value = info;
        localStorage.setItem('user', JSON.stringify(info));
    };
    const logout = () => {
        token.value = null;
        userInfo.value = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };
    // 从本地存储恢复用户信息
    const initUserInfo = () => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                userInfo.value = JSON.parse(userStr);
            }
            catch {
                userInfo.value = null;
            }
        }
    };
    // 初始化
    initUserInfo();
    return {
        token,
        userInfo,
        setToken,
        setUserInfo,
        logout,
    };
});
//# sourceMappingURL=user.js.map