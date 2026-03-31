import request from '@/utils/request';
export const authApi = {
    login(params) {
        return request.post('/auth/login', params);
    },
    logout() {
        return request.post('/auth/logout');
    },
    getProfile() {
        return request.get('/auth/profile');
    },
    refreshToken() {
        return request.post('/auth/refresh');
    },
};
export const carApi = {
    getList(params) {
        return request.get('/cars', params);
    },
    getById(id) {
        return request.get(`/cars/${id}`);
    },
    create(data) {
        return request.post('/cars', data);
    },
    update(id, data) {
        return request.put(`/cars/${id}`, data);
    },
    delete(id) {
        return request.delete(`/cars/${id}`);
    },
    searchByPlate(plate) {
        return request.get('/cars/search', { plate });
    },
};
export const repairOrderApi = {
    getList(params) {
        return request.get('/repair-orders', params);
    },
    getById(id) {
        return request.get(`/repair-orders/${id}`);
    },
    create(data) {
        return request.post('/repair-orders', data);
    },
    update(id, data) {
        return request.put(`/repair-orders/${id}`, data);
    },
    delete(id) {
        return request.delete(`/repair-orders/${id}`);
    },
    // 工单项目
    getItems(orderId) {
        return request.get(`/repair-orders/${orderId}/items`);
    },
    addItem(orderId, data) {
        return request.post(`/repair-orders/${orderId}/items`, data);
    },
    removeItem(orderId, itemId) {
        return request.delete(`/repair-orders/${orderId}/items/${itemId}`);
    },
};
export const materialApi = {
    getList(params) {
        return request.get('/materials', params);
    },
    getById(id) {
        return request.get(`/materials/${id}`);
    },
    create(data) {
        return request.post('/materials', data);
    },
    update(id, data) {
        return request.put(`/materials/${id}`, data);
    },
    delete(id) {
        return request.delete(`/materials/${id}`);
    },
};
//# sourceMappingURL=index.js.map