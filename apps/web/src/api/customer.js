import request from '@/utils/request';
export const customerApi = {
    getList(params) {
        return request.get('/customers', params);
    },
    getById(id) {
        return request.get(`/customers/${id}`);
    },
    create(data) {
        return request.post('/customers', data);
    },
    update(id, data) {
        return request.put(`/customers/${id}`, data);
    },
    delete(id) {
        return request.delete(`/customers/${id}`);
    },
};
export const supplierApi = {
    getList(params) {
        return request.get('/suppliers', params);
    },
    getById(id) {
        return request.get(`/suppliers/${id}`);
    },
    create(data) {
        return request.post('/suppliers', data);
    },
    update(id, data) {
        return request.put(`/suppliers/${id}`, data);
    },
    delete(id) {
        return request.delete(`/suppliers/${id}`);
    },
};
export const employeeApi = {
    getList(params) {
        return request.get('/employees', params);
    },
    getById(id) {
        return request.get(`/employees/${id}`);
    },
    create(data) {
        return request.post('/employees', data);
    },
    update(id, data) {
        return request.put(`/employees/${id}`, data);
    },
    delete(id) {
        return request.delete(`/employees/${id}`);
    },
};
//# sourceMappingURL=customer.js.map