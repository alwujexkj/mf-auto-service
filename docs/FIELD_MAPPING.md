# 字段映射对照表 (Field Mapping Reference)

> 本文档为旧系统 (SQL Server 2000) 到新系统 (PostgreSQL + Prisma) 的字段映射参考，供 Java Spring Boot 重构时使用。

## 命名规范对照

| 旧系统风格 | 新系统风格 (建议) | 说明 |
|-----------|-----------------|------|
| PascalCase (如 `Flage_pass`) | camelCase (如 `isApproved`) | 保持与前端 JSON 一致 |
| 缩写 + 下划线 (如 `ZfFlage`) | `isDeleted` / `isVoid` | Zf = 作废 |
| `N` 后缀 (如 `Supplier_N`) | `_id` 或直接用 `supplierId` | N 表示关联编号 |
| `Date_` 前缀 | 直接用日期字段名 | 如 `Date_order` → `orderDate` |

## 通用字段说明

| 字段名 | 类型 | 说明 | 映射建议 |
|--------|------|------|---------|
| `N` | Int | 主键自增 | `id` |
| `ZfFlage` | Boolean | 作废标志 (软删除) | `isDeleted` / `isVoid` |
| `Flage_pass` | Boolean | 审核标志 | `isApproved` / `isReviewed` |
| `Operator` | String | 创建人 | `createdBy` |
| `Date_opr` | String | 创建日期 | `createdAt` (DateTime) |
| `Operator_pass` | String | 审核人 | `approvedBy` |
| `Date_pass` | String | 审核日期 | `approvedAt` (DateTime) |
| `Bz` | String | 备注 | `remark` |

---

## 核心业务表

### 1. 采购订单 (buyorder)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `OrderNo` | String | 订单号 | `orderNo` |
| `OrderDate` | String | 订单日期 | `orderDate` |
| `Supplier_N` | Int | 供应商ID | `supplierId` |
| `Invoicetype` | String | 发票类型 | `invoiceType` |
| `Salor` | String | 业务员 | `salesperson` |
| `Operator` | String | 制单人 | `createdBy` |
| `Bz` | String | 备注 | `remark` |
| `Flage_pass` | Boolean | 已审核 | `isApproved` |
| `Flage_finish` | Boolean | 已完成 | `isCompleted` |
| `Date_finish` | String | 完成日期 | `completedAt` |

### 2. 采购送货单 (buysend)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `SendNo` | String | 送货单号 | `sendNo` |
| `SendDate` | String | 送货日期 | `sendDate` |
| `Supplier_N` | Int | 供应商ID | `supplierId` |
| `Money_send` | Decimal | 送货金额 | `sendAmount` |
| `Flage_pass` | Boolean | 已审核 | `isApproved` |
| `ZfFlage` | Boolean | 已作废 | `isVoid` |

### 3. 采购入库单 (buysendstockin)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `StockinNo` | String | 入库单号 | `stockInNo` |
| `StockinDate` | String | 入库日期 | `stockInDate` |
| `SendNo` | String | 对应送货单号 | `sendNo` |
| `Supplier_N` | Int | 供应商ID | `supplierId` |
| `Flage_pass` | Boolean | 已审核 | `isApproved` |

### 4. 采购退货单 (buyback)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `BackNo` | String | 退货单号 | `returnNo` |
| `BackDate` | String | 退货日期 | `returnDate` |
| `Supplier_N` | Int | 供应商ID | `supplierId` |
| `Money_back` | Decimal | 退货金额 | `returnAmount` |
| `Flage_pass` | Boolean | 已审核 | `isApproved` |

### 5. 销售单 (sellorder)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `SellNo` | String | 销售单号 | `sellNo` |
| `SellDate` | String | 销售日期 | `sellDate` |
| `Customer_N` | Int | 客户ID | `customerId` |
| `Money_sell` | Decimal | 销售金额 | `sellAmount` |
| `Flage_pass` | Boolean | 已审核 | `isApproved` |
| `Flage_finish` | Boolean | 已完成 | `isCompleted` |

### 6. 维修单 (carrepairorder)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `OrderNo` | String | 维修单号 | `orderNo` |
| `OrderDate` | String | 接车日期 | `orderDate` |
| `CarInfN` | Int | 车辆ID | `carId` |
| `Man_send` | String | 送修人 | `送修人姓名` |
| `Tel_send` | String | 送修人电话 | `送修人电话` |
| `CarrepairType` | String | 维修类型 | `repairType` |
| `DateIn` | String | 进场日期 | `checkInDate` |
| `DatePre` | String | 预完工日期 | `estimatedCompletionDate` |
| `FlagePass` | Int | 审核状态 | `isApproved` |
| `FlageFinish` | Int | 完工状态 | `isCompleted` |
| `Salor` | String | 接待员 | `receptionist` |
| `Operator` | String | 操作员 | `createdBy` |

### 7. 派工单 (carrepairfact)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `FactNo` | String | 派工单号 | `dispatchNo` |
| `FactDate` | String | 派工日期 | `dispatchDate` |
| `OrderNo` | String | 关联维修单号 | `repairOrderNo` |
| `Date_fact_s` | String | 实际开工日期 | `actualStartDate` |
| `Date_fact_z` | String | 实际完工日期 | `actualEndDate` |
| `Flage_pass` | Boolean | 已审核 | `isApproved` |

### 8. 库存表 (partinf)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `Part_code` | String | 配件编码 | `partCode` |
| `Descript` | String | 配件名称 | `partName` |
| `Model` | String | 规格型号 | `model` |
| `Stand` | String | 适用车型 | `vehicleModel` |
| `Dw` | String | 单位 | `unit` |
| `Quantity` | Decimal | 库存数量 | `quantity` |
| `Price_buy` | Decimal | 采购单价 | `purchasePrice` |
| `Price_sell` | Decimal | 销售单价 | `sellingPrice` |
| `Pinyin` | String | 拼音码 | `pinyinCode` |

### 9. 供应商 (supplier)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `Supplier` | String | 供应商名称 | `name` |
| `Code` | String | 供应商编码 | `code` |
| `Man` | String | 联系人 | `contactPerson` |
| `Tel` | String | 联系电话 | `phone` |
| `Address` | String | 地址 | `address` |
| `Pre_s_money` | Decimal | 预付金额 | `prepaidAmount` |
| `Pre_f_money` | Decimal | 应付金额 | `payableAmount` |

### 10. 客户 (customer)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `Customer` | String | 客户名称 | `name` |
| `Code` | String | 客户编码 | `code` |
| `Man` | String | 联系人 | `contactPerson` |
| `Tel` | String | 联系电话 | `phone` |
| `Mp` | String | 手机 | `mobilePhone` |
| `Address` | String | 地址 | `address` |
| `Birthday` | String | 生日 | `birthday` |
| `Customer_type_N` | Int | 客户类型ID | `customerTypeId` |

### 11. 车辆 (car_inf)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `CarNo` | String | 车牌号 | `licensePlate` |
| `Carcard` | String | 车架号 | `vin` |
| `Engno` | String | 发动机号 | `engineNo` |
| `Model` | String | 车型 | `vehicleModel` |
| `Color` | String | 颜色 | `color` |
| `Brand` | String | 品牌 | `brand` |
| `Carman` | String | 车主姓名 | `ownerName` |
| `Tel_carman` | String | 车主电话 | `ownerPhone` |

### 12. 员工 (employee)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `Name` | String | 姓名 | `name` |
| `Code` | String | 工号 | `employeeCode` |
| `Sex` | String | 性别 | `gender` |
| `Age` | Int | 年龄 | `age` |
| `Tel` | String | 联系电话 | `phone` |
| `Employee_type_N` | Int | 员工类型ID | `employeeTypeId` |
| `Employee_level_N` | Int | 职级ID | `levelId` |

### 13. 会员账户 (customer_my)

| DB字段 | 类型 | 说明 | 建议映射 |
|--------|------|------|---------|
| `N` | Int | 主键 | `id` |
| `Customer_N` | Int | 客户ID | `customerId` |
| `Money_base` | Decimal | 账户余额 | `balance` |
| `Pre_s_money` | Decimal | 预存金额 | `prepaidAmount` |
| `Pre_f_money` | Decimal | 欠费金额 | `arrearsAmount` |
| `Point` | Int | 积分 | `points` |

---

## 日期字段处理建议

> ⚠️ 旧系统所有日期字段均为 `String`，建议在 Java 中使用 `LocalDateTime`

| 场景 | String 格式 | Java 类型 |
|------|-------------|-----------|
| 年月日 | `2026-03-31` | `LocalDate` |
| 带时间 | `2026-03-31 14:30:00` | `LocalDateTime` |
| 仅时间 | `14:30:00` | `LocalTime` |
| Unix时间戳 | `1743440400` | `Instant` |

---

## 业务状态字段对照

### 审核状态 (Flage_pass)
| 值 | 说明 | 建议枚举 |
|----|------|---------|
| `false` / `0` | 未审核 | `PENDING` |
| `true` / `1` | 已审核 | `APPROVED` |

### 完工状态 (Flage_finish)
| 值 | 说明 | 建议枚举 |
|----|------|---------|
| `false` / `0` | 未完工 | `IN_PROGRESS` |
| `true` / `1` | 已完工 | `COMPLETED` |

### 作废状态 (ZfFlage)
| 值 | 说明 | 建议枚举 |
|----|------|---------|
| `false` / `null` | 有效 | `ACTIVE` |
| `true` | 已作废 | `VOID` / `DELETED` |

---

## 常用 ID 字段对照

| 字段 | 关联表 | 说明 |
|------|--------|------|
| `Supplier_N` | `supplier.N` | 供应商ID |
| `Customer_N` | `customer.N` | 客户ID |
| `CarInfN` | `car_inf.N` | 车辆ID |
| `Employee_N` | `employee.N` | 员工ID |
| `OrderNo` | `carrepairorder.OrderNo` | 维修单号 (跨表关联) |
| `SendNo` | `buysend.SendNo` | 送货单号 |

---

## 审计字段

| 字段 | 说明 | 建议 |
|------|------|------|
| `Operator` | 创建人 | `createdBy` |
| `Date_opr` | 创建时间 | `createdAt` |
| `Operator_pass` | 审核人 | `approvedBy` |
| `Date_pass` | 审核时间 | `approvedAt` |
| `Operator_m` | 修改人 | `updatedBy` |
| `Date_m` | 修改时间 | `updatedAt` |

---

*文档生成时间: 2026-03-31*
