// 通用类型定义

// API响应结构
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

// 分页响应
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

// 分页查询参数
export interface PaginationParams {
  page?: number
  pageSize?: number
  keyword?: string
}

// 用户相关
export interface User {
  id: number
  username: string
  name: string
  phone?: string
  email?: string
  department?: string
  roles: string[]
  permissions: string[]
}

// 车辆相关
export interface Car {
  N: number
  CarNo: string
  Descript?: string
  Model?: string
  Stand?: string
  Car_type?: string
  Color?: string
  No_cj?: string
  No_fdj?: string
  Carman?: string
  Tel_carman?: string
  Man?: string
  Tel?: string
  Area?: string
}

// 维修工单
export interface RepairOrder {
  N: number
  OrderNo: string
  OrderDate?: string
  Car_inf_N?: number
  carInfo?: Car
  Man_send?: string
  Tel_send?: string
  Quantity_oil?: number
  Quantity_run?: number
  Carrepair_type?: string
  Date_in?: string
  Time_in?: string
  Date_pre?: string
  Time_pre?: string
  Bz_repair?: string
  Salor?: string
  Operator?: string
  Flage_pass?: number
  Flage_finish?: number
}

// 配件
export interface Material {
  N: number
  Part_code?: string
  Descript?: string
  Model?: string
  Stand?: string
  Dw?: string
  Price_sell?: number
  Price_buy?: number
  Quantity?: number
}

// 供应商
export interface Supplier {
  N: number
  Supplier?: string
  Code?: string
  Man?: string
  Tel?: string
  Address?: string
}

// 客户
export interface Customer {
  N: number
  Customer?: string
  Code?: string
  Man?: string
  Tel?: string
  Phone?: string
  Address?: string
}