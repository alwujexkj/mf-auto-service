import request from '@/utils/request'

// 用户相关 API
export interface LoginParams {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  user: UserInfo
}

export interface UserInfo {
  id: number
  username: string
  name: string
  phone?: string
  email?: string
  department?: string
  roleId?: number
  roleName?: string
  roles?: string[]
  permissions?: string[]
}

export const authApi = {
  login(params: LoginParams): Promise<LoginResult> {
    return request.post('/auth/login', params)
  },

  logout(): Promise<void> {
    return request.post('/auth/logout')
  },

  getProfile(): Promise<UserInfo> {
    return request.get('/auth/profile')
  },

  refreshToken(): Promise<{ token: string }> {
    return request.post('/auth/refresh')
  },
}

// 车辆相关 API
export interface CarInfo {
  N: number
  CarNo: string
  model?: string
  color?: string
  noCj?: string
  noFdj?: string
  carman?: string
  telCarman?: string
  man?: string
  tel?: string
}

export const carApi = {
  getList(params?: { keyword?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: CarInfo[]; total: number }>('/cars', params)
  },

  getById(id: number) {
    return request.get<CarInfo>(`/cars/${id}`)
  },

  create(data: Partial<CarInfo>) {
    return request.post<CarInfo>('/cars', data)
  },

  update(id: number, data: Partial<CarInfo>) {
    return request.put<CarInfo>(`/cars/${id}`, data)
  },

  delete(id: number) {
    return request.delete(`/cars/${id}`)
  },

  searchByPlate(plate: string) {
    return request.get<CarInfo[]>('/cars/search', { plate })
  },
}

// 维修工单 API
export interface RepairOrder {
  id: number
  OrderNo: string
  OrderDate?: string
  Car_inf_N?: number
  carInfo?: CarInfo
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
  Flage_pass?: boolean
  Flage_finish?: boolean
  Status?: string
}

export interface RepairOrderContent {
  N: number
  OrderNo?: string
  CargoInfN?: number
  CargoName?: string
  PriceSell?: number
  Zk?: number
  Quantity?: number
}

export const repairOrderApi = {
  getList(params?: {
    keyword?: string
    status?: string
    startDate?: string
    endDate?: string
    page?: number
    pageSize?: number
  }) {
    return request.get<{ items: RepairOrder[]; total: number }>('/repair-orders', params)
  },

  getById(id: number) {
    return request.get<RepairOrder>(`/repair-orders/${id}`)
  },

  create(data: Partial<RepairOrder>) {
    return request.post<RepairOrder>('/repair-orders', data)
  },

  update(id: number, data: Partial<RepairOrder>) {
    return request.put<RepairOrder>(`/repair-orders/${id}`, data)
  },

  delete(id: number) {
    return request.delete(`/repair-orders/${id}`)
  },

  getItems(orderId: number) {
    return request.get<RepairOrderContent[]>(`/repair-orders/${orderId}/items`)
  },

  addItem(orderId: number, data: Partial<RepairOrderContent>) {
    return request.post<RepairOrderContent>(`/repair-orders/${orderId}/items`, data)
  },

  removeItem(orderId: number, itemId: number) {
    return request.delete(`/repair-orders/${orderId}/items/${itemId}`)
  },
}

// 配件 API
export interface Material {
  N: number
  PartCode?: string
  Descript?: string
  Model?: string
  Stand?: string
  Dw?: string
  PriceSell?: number
  PriceBuy?: number
  Quantity?: number
}

export const materialApi = {
  getList(params?: { keyword?: string; typeId?: number; page?: number; pageSize?: number }) {
    return request.get<{ items: Material[]; total: number }>('/materials', params)
  },

  getById(id: number) {
    return request.get<Material>(`/materials/${id}`)
  },

  create(data: Partial<Material>) {
    return request.post<Material>('/materials', data)
  },

  update(id: number, data: Partial<Material>) {
    return request.put<Material>(`/materials/${id}`, data)
  },

  delete(id: number) {
    return request.delete(`/materials/${id}`)
  },
}

export interface StockOut {
  N: number
  FactsoNo?: string
  FactsoDate?: string
  FactNo?: string
  Department_N?: number
  Worker?: string
  Operator?: string
  Bz?: string
  Flage_pass?: boolean
  Operator_pass?: string
  Date_pass?: string
}

export const stockOutApi = {
  getList(params?: { keyword?: string; orderNo?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: StockOut[]; total: number }>('/stockout', params)
  },

  getById(id: number) {
    return request.get<StockOut>(`/stockout/${id}`)
  },

  create(data: Partial<StockOut>) {
    return request.post<StockOut>('/stockout', data)
  },

  update(id: number, data: Partial<StockOut>) {
    return request.put<StockOut>(`/stockout/${id}`, data)
  },

  pass(id: number, operator?: string) {
    return request.put<StockOut>(`/stockout/${id}/pass`, { operator })
  },

  delete(id: number) {
    return request.delete(`/stockout/${id}`)
  },
}

export interface Employee {
  id: number
  Name?: string
  Department_N?: number
  E_code?: string
  Tel?: string
}

export const employeeApi = {
  getList(params?: { keyword?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: Employee[]; total: number }>('/employees', params)
  },
}

export interface Dispatch {
  id: number
  FactNo?: string
  FactDate?: string
  OrderNo?: string
  Date_fact_s?: string
  Time_fact_s?: string
  Date_fact_z?: string
  Time_fact_z?: string
  Operator?: string
  Bz?: string
  ZfFlage?: boolean
  Flage_pass?: boolean
  Operator_pass?: string
  Date_pass?: string
  orderInfo?: RepairOrder
}

export const dispatchApi = {
  getList(params?: { keyword?: string; status?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: Dispatch[]; total: number }>('/dispatches', params)
  },

  getById(id: number) {
    return request.get<Dispatch>(`/dispatches/${id}`)
  },

  create(data: {
    orderNo?: string
    dateFactS?: string
    timeFactS?: string
    dateFactZ?: string
    operator?: string
    bz?: string
    updateOrderStatus?: boolean
  }) {
    return request.post<Dispatch>('/dispatches', data)
  },

  update(id: number, data: {
    OrderNo?: string
    Date_fact_s?: string
    Time_fact_s?: string
    Date_fact_z?: string
    Operator?: string
    Bz?: string
  }) {
    return request.put<Dispatch>(`/dispatches/${id}`, data)
  },

  complete(id: number, operator?: string) {
    return request.put<Dispatch>(`/dispatches/${id}/complete`, { operator })
  },

  delete(id: number) {
    return request.delete(`/dispatches/${id}`)
  },

  getByOrderNo(orderNo: string) {
    return request.get<Dispatch[]>(`/dispatches/order/${orderNo}`)
  },
}

export interface Stock {
  N: number
  Part_code?: string
  Descript?: string
  Model?: string
  Dw?: string
  Quantity?: number
  Buy_price?: number
  Sell_price?: number
  Storage?: string
  Storage_N?: number
}

export const stockApi = {
  getList(params?: { keyword?: string; partCode?: string; name?: string; storage?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: Stock[]; total: number }>('/stock', params)
  },

  exportExcel(params?: { keyword?: string; partCode?: string; name?: string; storage?: string }) {
    return request.get<Blob>('/stock/export', { ...params })
  },
}

export interface StockCheck {
  id: number
  N?: number
  PdNo?: string
  PdDate?: string
  Storage_inf_N?: number
  storageName?: string
  Operator?: string
  Bz?: string
  ZfFlage?: boolean
  Flage_pass?: boolean
  Operator_pass?: string
  Date_pass?: string
}

export const stockCheckApi = {
  getList(params?: { keyword?: string; startDate?: string; endDate?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: StockCheck[]; total: number }>('/check', params)
  },

  getById(id: number) {
    return request.get<StockCheck>(`/check/${id}`)
  },

  create(data: { pdNo?: string; pdDate?: string; storageId?: number; operator?: string; bz?: string }) {
    return request.post<StockCheck>('/check', data)
  },

  update(id: number, data: { pdDate?: string; storageId?: number; operator?: string; bz?: string }) {
    return request.put<StockCheck>(`/check/${id}`, data)
  },

  pass(id: number, operator?: string) {
    return request.put<StockCheck>(`/check/${id}/pass`, { operator })
  },

  delete(id: number) {
    return request.delete(`/check/${id}`)
  },
}

export interface Storage {
  id: number
  N?: number
  Storage?: string
  Location?: string
  Storage_memo?: string
}

export const storageApi = {
  getList() {
    return request.get<Storage[]>('/check/storages/list')
  },
}

export interface Inbound {
  id: number
  SendNo?: string
  SendDate?: string
  Supplier_N?: number
  supplierId?: number
  supplier?: { id: number; Supplier?: string }
  supplierName?: string
  Invoicetype?: string
  DeliveryAddr?: string
  Salor?: string
  Operator?: string
  Bz?: string
  ZfFlage?: boolean
  Flage_pass?: boolean
  Operator_pass?: string
  Date_pass?: string
  sendDate?: string
  invoiceType?: string
  deliveryAddr?: string
  salor?: string
  operator?: string
  remark?: string
}

export interface InboundItem {
  id: number
  SendNo?: string
  Part_code?: string
  Descript?: string
  Dw?: string
  Quantity?: number
  Price?: number
  Amount?: number
}

export const inboundApi = {
  getList(params?: { keyword?: string; startDate?: string; endDate?: string; supplierId?: number; page?: number; pageSize?: number }) {
    return request.get<{ items: Inbound[]; total: number }>('/inbound', params)
  },

  getById(id: number) {
    return request.get<Inbound>(`/inbound/${id}`)
  },

  create(data: Partial<Inbound> & { items?: Partial<InboundItem>[] }) {
    return request.post<Inbound>('/inbound', data)
  },

  update(id: number, data: Partial<Inbound>) {
    return request.put<Inbound>(`/inbound/${id}`, data)
  },

  pass(id: number, operator?: string) {
    return request.put<Inbound>(`/inbound/${id}/pass`, { operator })
  },

  delete(id: number) {
    return request.delete(`/inbound/${id}`)
  },

  getItems(id: number) {
    return request.get<InboundItem[]>(`/inbound/${id}/items`)
  },

  addItem(id: number, data: Partial<InboundItem>) {
    return request.post<InboundItem>(`/inbound/${id}/items`, data)
  },

  removeItem(id: number, itemId: number) {
    return request.delete(`/inbound/${id}/items/${itemId}`)
  },
}

export interface Supplier {
  id: number
  Supplier?: string
  Code?: string
  Pinyin?: string
  Man?: string
  Tel?: string
  Address?: string
}

export const supplierApi = {
  getList(params?: { keyword?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: Supplier[]; total: number }>('/suppliers', params)
  },

  getById(id: number) {
    return request.get<Supplier>(`/suppliers/${id}`)
  },
}

export interface OutboundItem {
  id: number
  Outbound_N: number
  Part_code?: string
  Descript?: string
  Quantity?: number
  Price?: number
  Amount?: number
}

export interface Outbound {
  id: number
  OutboundNo?: string
  OutboundDate?: string
  Worker?: string
  Department_N?: number
  Operator?: string
  Bz?: string
  ZfFlage?: boolean
  Flage_pass?: boolean
  Operator_pass?: string
  Date_pass?: string
  items?: OutboundItem[]
}

export const outboundApi = {
  getList(params?: { keyword?: string; startDate?: string; endDate?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: Outbound[]; total: number }>('/outbound', params)
  },

  getById(id: number) {
    return request.get<Outbound>(`/outbound/${id}`)
  },

  create(data: {
    worker?: string
    departmentId?: number
    bz?: string
    items?: Array<{ partCode?: string; descript?: string; quantity?: number; price?: number; amount?: number }>
  }) {
    return request.post<Outbound>('/outbound', data)
  },

  update(id: number, data: { worker?: string; departmentId?: number; bz?: string }) {
    return request.put<Outbound>(`/outbound/${id}`, data)
  },

  pass(id: number, operator?: string) {
    return request.put<Outbound>(`/outbound/${id}/pass`, { operator })
  },

  delete(id: number) {
    return request.delete(`/outbound/${id}`)
  },

  addItem(id: number, data: { partCode?: string; descript?: string; quantity?: number; price?: number; amount?: number }) {
    return request.post<OutboundItem>(`/outbound/${id}/items`, data)
  },

  removeItem(id: number, itemId: number) {
    return request.delete(`/outbound/${id}/items/${itemId}`)
  },
}

export interface PurchaseInbound {
  id: number
  SendNo?: string
  SendDate?: string
  Supplier_N?: number
  supplier?: { id: number; Supplier?: string }
  Invoicetype?: string
  DeliveryAddr?: string
  Salor?: string
  Operator?: string
  Bz?: string
  ZfFlage?: boolean
  Flage_pass?: boolean
  Operator_pass?: string
  Date_pass?: string
}

export interface PurchaseInboundItem {
  id: number
  SendNo?: string
  Part_code?: string
  Descript?: string
  Dw?: string
  Quantity?: number
  Price?: number
  Amount?: number
}

export const purchaseInboundApi = {
  getList(params?: { keyword?: string; startDate?: string; endDate?: string; supplierId?: number; page?: number; pageSize?: number }) {
    return request.get<{ items: PurchaseInbound[]; total: number }>('/purchase-inbound', params)
  },

  getById(id: number) {
    return request.get<PurchaseInbound>(`/purchase-inbound/${id}`)
  },

  create(data: Partial<PurchaseInbound> & { items?: Partial<PurchaseInboundItem>[] }) {
    return request.post<PurchaseInbound>('/purchase-inbound', data)
  },

  update(id: number, data: Partial<PurchaseInbound>) {
    return request.put<PurchaseInbound>(`/purchase-inbound/${id}`, data)
  },

  pass(id: number, operator?: string) {
    return request.put<PurchaseInbound>(`/purchase-inbound/${id}/pass`, { operator })
  },

  delete(id: number) {
    return request.delete(`/purchase-inbound/${id}`)
  },

  getItems(id: number) {
    return request.get<PurchaseInboundItem[]>(`/purchase-inbound/${id}/items`)
  },

  addItem(id: number, data: Partial<PurchaseInboundItem>) {
    return request.post<PurchaseInboundItem>(`/purchase-inbound/${id}/items`, data)
  },

  removeItem(id: number, itemId: number) {
    return request.delete(`/purchase-inbound/${id}/items/${itemId}`)
  },
}

export interface PurchaseOrder {
  id: number
  orderNo?: string
  orderDate?: string
  supplierId?: number
  supplier?: { id: number; Supplier?: string }
  supplierName?: string
  invoicetype?: string
  deliveryAddr?: string
  salor?: string
  operator?: string
  bz?: string
  flagePass?: number
  flageFinish?: number
  operatorPass?: string
  datePass?: string
  operatorFinish?: string
  dateFinish?: string
  totalAmount?: number
  contents?: PurchaseOrderItem[]
}

export interface PurchaseOrderItem {
  id: number
  cargoInfId?: number
  priceBuy?: number
  quantity?: number
  priceSell?: number
  bzContent?: string
}

export const purchaseOrderApi = {
  getList(params?: { keyword?: string; supplierId?: number; startDate?: string; endDate?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: PurchaseOrder[]; total: number }>('/purchase', params)
  },

  getById(id: number) {
    return request.get<PurchaseOrder>(`/purchase/${id}`)
  },

  create(data: Partial<PurchaseOrder> & { items?: Partial<PurchaseOrderItem>[] }) {
    return request.post<PurchaseOrder>('/purchase', data)
  },

  update(id: number, data: Partial<PurchaseOrder>) {
    return request.put<PurchaseOrder>(`/purchase/${id}`, data)
  },

  pass(id: number, operator?: string) {
    return request.put<PurchaseOrder>(`/purchase/${id}/pass`, { operator })
  },

  finish(id: number, operator?: string) {
    return request.put<PurchaseOrder>(`/purchase/${id}/finish`, { operator })
  },

  delete(id: number) {
    return request.delete(`/purchase/${id}`)
  },

  getItems(id: number) {
    return request.get<PurchaseOrderItem[]>(`/purchase/${id}/items`)
  },

  addItem(id: number, data: Partial<PurchaseOrderItem>) {
    return request.post<PurchaseOrderItem>(`/purchase/${id}/items`, data)
  },

  removeItem(id: number, itemId: number) {
    return request.delete(`/purchase/${id}/items/${itemId}`)
  },
}

export interface PurchaseReturn {
  id: number
  ReturnNo?: string
  ReturnDate?: string
  Supplier_N?: number
  supplier?: { id: number; Supplier?: string }
  Salor?: string
  Operator?: string
  Bz?: string
  ZfFlage?: boolean
  Flage_pass?: boolean
  Operator_pass?: string
  Date_pass?: string
  returnDate?: string
  supplierId?: number
  salor?: string
  operator?: string
  remark?: string
}

export interface PurchaseReturnItem {
  id: number
  ReturnNo?: string
  Part_code?: string
  Descript?: string
  Dw?: string
  Quantity?: number
  Price?: number
  Amount?: number
}

export const purchaseReturnApi = {
  getList(params?: { keyword?: string; startDate?: string; endDate?: string; supplierId?: number; page?: number; pageSize?: number }) {
    return request.get<{ items: PurchaseReturn[]; total: number }>('/purchase-return', params)
  },

  getById(id: number) {
    return request.get<PurchaseReturn>(`/purchase-return/${id}`)
  },

  create(data: Partial<PurchaseReturn> & { items?: Partial<PurchaseReturnItem>[] }) {
    return request.post<PurchaseReturn>('/purchase-return', data)
  },

  update(id: number, data: Partial<PurchaseReturn>) {
    return request.put<PurchaseReturn>(`/purchase-return/${id}`, data)
  },

  pass(id: number, operator?: string) {
    return request.put<PurchaseReturn>(`/purchase-return/${id}/pass`, { operator })
  },

  delete(id: number) {
    return request.delete(`/purchase-return/${id}`)
  },

  getItems(id: number) {
    return request.get<PurchaseReturnItem[]>(`/purchase-return/${id}/items`)
  },

  addItem(id: number, data: Partial<PurchaseReturnItem>) {
    return request.post<PurchaseReturnItem>(`/purchase-return/${id}/items`, data)
  },

  removeItem(id: number, itemId: number) {
    return request.delete(`/purchase-return/${id}/items/${itemId}`)
  },
}

export interface SellCash {
  id: number
  N?: number
  SellNo?: string
  SellDate?: string
  Customer_N?: number
  customer?: { id: number; Customer?: string; Man?: string; Tel?: string; Address?: string }
  customerName?: string
  customerContact?: string
  customerTel?: string
  customerAddress?: string
  InvoiceType?: string
  DeliveryAddr?: string
  Paymethod?: string
  Money_fina?: number
  Operator?: string
  Bz?: string
  ZfFlage?: boolean
  Flage_pass?: boolean
  Operator_pass?: string
  Date_pass?: string
}

export interface SellCashItem {
  id: number
  SellNo?: string
  Part_code?: string
  Descript?: string
  Dw?: string
  Quantity?: number
  Price?: number
  Amount?: number
}

export const sellCashApi = {
  getList(params?: { keyword?: string; startDate?: string; endDate?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: SellCash[]; total: number }>('/sales/cash', params)
  },

  getById(id: number) {
    return request.get<SellCash>(`/sales/cash/${id}`)
  },

  create(data: Partial<SellCash> & { items?: Partial<SellCashItem>[] }) {
    return request.post<SellCash>('/sales/cash', data)
  },

  update(id: number, data: Partial<SellCash>) {
    return request.put<SellCash>(`/sales/cash/${id}`, data)
  },

  pass(id: number, operator?: string) {
    return request.put<SellCash>(`/sales/cash/${id}/pass`, { operator })
  },

  delete(id: number) {
    return request.delete(`/sales/cash/${id}`)
  },
}

export interface Payment {
  id: number
  PayNo?: string
  PayDate?: string
  Supplier_N?: number
  supplier?: { id: number; Supplier?: string }
  supplierName?: string
  Company_base_N?: number
  Money_kp?: number
  Date_kp?: string
  Invoicetype?: string
  Money_pay?: number
  Money_cash?: number
  Paymethod?: string
  No_pay?: string
  Operator?: string
  Date_opr?: string
  Bz?: string
  ZfFlage?: boolean
  Flage_pass?: boolean
  Operator_pass?: string
  Date_pass?: string
}

export const paymentApi = {
  getList(params?: { keyword?: string; supplierId?: number; startDate?: string; endDate?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: Payment[]; total: number }>('/payment', params)
  },

  getById(id: number) {
    return request.get<Payment>(`/payment/${id}`)
  },

  create(data: Partial<Payment>) {
    return request.post<Payment>('/payment', data)
  },

  update(id: number, data: Partial<Payment>) {
    return request.put<Payment>(`/payment/${id}`, data)
  },

  pass(id: number, operator?: string) {
    return request.put<Payment>(`/payment/${id}/pass`, { operator })
  },

  delete(id: number) {
    return request.delete(`/payment/${id}`)
  },
}

export interface Invoice {
  id: number
  KpNo?: string
  KpDate?: string
  Supplier_N?: number
  Customer_N?: number
  Money_kp?: number
  Invoicetype?: string
  Money_tax?: number
  No_kp?: string
  Operator?: string
  Date_opr?: string
  Bz?: string
  ZfFlage?: boolean
  Flage_pass?: boolean
  Operator_pass?: string
  Date_pass?: string
  Bz_pass?: string
  type?: 'buy' | 'sell'
  invoiceType?: string
  partyId?: number
  partyName?: string
  amount?: number
  taxAmount?: number
}

export const invoiceApi = {
  getList(params?: { keyword?: string; type?: string; startDate?: string; endDate?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: Invoice[]; total: number }>('/invoice', params)
  },

  getBuyById(id: number) {
    return request.get<Invoice>(`/invoice/buy/${id}`)
  },

  getSellById(id: number) {
    return request.get<Invoice>(`/invoice/sell/${id}`)
  },

  createBuy(data: Partial<Invoice>) {
    return request.post<Invoice>('/invoice/buy', data)
  },

  createSell(data: Partial<Invoice>) {
    return request.post<Invoice>('/invoice/sell', data)
  },

  updateBuy(id: number, data: Partial<Invoice>) {
    return request.put<Invoice>(`/invoice/buy/${id}`, data)
  },

  updateSell(id: number, data: Partial<Invoice>) {
    return request.put<Invoice>(`/invoice/sell/${id}`, data)
  },

  passBuy(id: number, operator?: string) {
    return request.put<Invoice>(`/invoice/buy/${id}/pass`, { operator })
  },

  passSell(id: number, operator?: string) {
    return request.put<Invoice>(`/invoice/sell/${id}/pass`, { operator })
  },

  deleteBuy(id: number) {
    return request.delete(`/invoice/buy/${id}`)
  },

  deleteSell(id: number) {
    return request.delete(`/invoice/sell/${id}`)
  },
}

export interface PayableItem {
  supplierId: number
  supplierName: string
  supplierCode: string
  contact?: string
  phone?: string
  preSMoney: number
  preFMoney: number
  totalPayable: number
  totalPaid: number
  unpaid: number
}

export interface PayableDetail {
  supplier: {
    id: number
    name: string
    code: string
    contact?: string
    phone?: string
    address?: string
    preSMoney: number
    preFMoney: number
  }
  summary: {
    totalPayable: number
    totalPaid: number
    unpaid: number
  }
  inboundRecords: Array<{
    sendNo: string
    sendDate: string
    totalAmount: number
  }>
  paymentRecords: Array<{
    payNo: string
    payDate: string
    moneyPay: number
    moneyCash: number
    moneyKp: number
    payMethod: string
    operator: string
    remark?: string
  }>
}

export interface PaymentRecord {
  id: number
  payNo: string
  payDate: string
  supplierId: number
  supplierName: string
  supplierCode: string
  moneyKp: number
  moneyPay: number
  moneyCash: number
  payMethod: string
  operator: string
  bz?: string
}

export const financeApi = {
  getPayableList(params?: { supplierId?: number; startDate?: string; endDate?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: PayableItem[]; total: number }>('/finance/payable', params)
  },

  getPayableDetail(supplierId: number, params?: { startDate?: string; endDate?: string }) {
    return request.get<PayableDetail>(`/finance/payable/${supplierId}`, params)
  },

  getPaymentRecords(params?: { supplierId?: number; startDate?: string; endDate?: string; page?: number; pageSize?: number }) {
    return request.get<{ items: PaymentRecord[]; total: number }>('/finance/payment-records', params)
  },
}

export interface Customer {
  id: number
  N?: number
  Customer?: string
  Code?: string
  Pinyin?: string
  Man?: string
  Mp?: string
  Tel?: string
  Address?: string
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