import request from '@/utils/request'

// 客户相关 API
export interface Customer {
  id: number
  Customer?: string
  Code?: string
  Pinyin?: string
  Type?: string
  PyIndex?: string
  TtlName?: string
  Area?: string
  Man?: string
  Tel?: string
  Fax?: string
  Postcode?: string
  Address?: string
  Bank?: string
  Accout?: string
  TaxNo?: string
  Note?: string
}

export const customerApi = {
  getList(params?: { keyword?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: Customer[]; total: number }>('/customers', params)
  },

  getById(id: number) {
    return request.get<Customer>(`/customers/${id}`)
  },

  create(data: Partial<Customer>) {
    return request.post<Customer>('/customers', data)
  },

  update(id: number, data: Partial<Customer>) {
    return request.put<Customer>(`/customers/${id}`, data)
  },

  delete(id: number) {
    return request.delete(`/customers/${id}`)
  },
}

// 供应商相关 API
export interface Supplier {
  id: number
  Supplier?: string
  Code?: string
  Pinyin?: string
  Type?: string
  PyIndex?: string
  TtlName?: string
  Area?: string
  Man?: string
  Tel?: string
  Fax?: string
  Postcode?: string
  Address?: string
  Bank?: string
  Accout?: string
  TaxNo?: string
  Note?: string
}

export const supplierApi = {
  getList(params?: { keyword?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: Supplier[]; total: number }>('/suppliers', params)
  },

  getById(id: number) {
    return request.get<Supplier>(`/suppliers/${id}`)
  },

  create(data: Partial<Supplier>) {
    return request.post<Supplier>('/suppliers', data)
  },

  update(id: number, data: Partial<Supplier>) {
    return request.put<Supplier>(`/suppliers/${id}`, data)
  },

  delete(id: number) {
    return request.delete(`/suppliers/${id}`)
  },
}

// 员工相关 API
export interface Employee {
  id: number
  Name?: string
  Code?: string
  Sex?: string
  Birthday?: string
  IdCard?: string
  Mobile?: string
  Tel?: string
  Address?: string
  Department_N?: number
  Position?: string
  Date_in?: string
  Date_out?: string
  Status?: string
  Bz?: string
}

export const employeeApi = {
  getList(params?: { keyword?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: Employee[]; total: number }>('/employees', params)
  },

  getById(id: number) {
    return request.get<Employee>(`/employees/${id}`)
  },

  create(data: Partial<Employee>) {
    return request.post<Employee>('/employees', data)
  },

  update(id: number, data: Partial<Employee>) {
    return request.put<Employee>(`/employees/${id}`, data)
  },

  delete(id: number) {
    return request.delete(`/employees/${id}`)
  },
}