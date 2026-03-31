# API Documentation - 美孚汽修系统

## Base URL
```
http://localhost:3001/api/v1
```

## Authentication
All endpoints (except `/auth/login`) require JWT token authentication.

### Login
```
POST /auth/login
Content-Type: application/json

Request:
{
  "username": "string",
  "password": "string"
}

Response:
{
  "code": 0,
  "message": "success",
  "data": {
    "token": "jwt_token_string",
    "user": {
      "id": number,
      "username": "string",
      "name": "string",
      "roleId": number,
      "roleName": "string"
    }
  }
}
```

### Get Profile
```
GET /auth/profile
Authorization: Bearer <token>

Response:
{
  "code": 0,
  "message": "success",
  "data": {
    "id": number,
    "username": "string",
    "name": "string",
    "roleId": number,
    "roleName": "string",
    "permissions": ["string"]
  }
}
```

### Change Password
```
POST /auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "oldPassword": "string",
  "newPassword": "string"
}
```

---

## User Management

### List Users
```
GET /users?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get User
```
GET /users/:id
Authorization: Bearer <token>
```

### Create User
```
POST /users
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "username": "string",
  "password": "string",
  "name": "string",
  "email": "string",
  "phone": "string",
  "roleId": number
}
```

### Update User
```
PUT /users/:id
Authorization: Bearer <token>
Content-Type: application/json
```

### Delete User
```
DELETE /users/:id
Authorization: Bearer <token>
```

---

## Role Management

### List Roles
```
GET /roles
Authorization: Bearer <token>
```

### Get Role
```
GET /roles/:id
Authorization: Bearer <token>
```

### Create Role
```
POST /roles
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "name": "string",
  "code": "string",
  "description": "string"
}
```

### Update Role
```
PUT /roles/:id
Authorization: Bearer <token>
```

### Delete Role
```
DELETE /roles/:id
Authorization: Bearer <token>
```

### Assign Permissions to Role
```
POST /roles/:id/permissions
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "permissionIds": [number]
}
```

---

## Permission Management

### List Permissions
```
GET /permissions?type=menu|button
Authorization: Bearer <token>
```

---

## Car Management

### List Cars
```
GET /cars?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Car
```
GET /cars/:id
Authorization: Bearer <token>
```

### Create Car
```
POST /cars
Authorization: Bearer <token>
Content-Type: application/json
```

### Update Car
```
PUT /cars/:id
Authorization: Bearer <token>
```

### Delete Car
```
DELETE /cars/:id
Authorization: Bearer <token>
```

### Search Cars by Plate
```
GET /cars/search/:plate
Authorization: Bearer <token>
```

---

## Customer Management

### List Customers
```
GET /customers?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Customer
```
GET /customers/:id
Authorization: Bearer <token>
```

### Create Customer
```
POST /customers
Authorization: Bearer <token>
```

### Update Customer
```
PUT /customers/:id
Authorization: Bearer <token>
```

### Delete Customer
```
DELETE /customers/:id
Authorization: Bearer <token>
```

---

## Supplier Management

### List Suppliers
```
GET /suppliers?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Supplier
```
GET /suppliers/:id
Authorization: Bearer <token>
```

### Create Supplier
```
POST /suppliers
Authorization: Bearer <token>
```

### Update Supplier
```
PUT /suppliers/:id
Authorization: Bearer <token>
```

### Delete Supplier
```
DELETE /suppliers/:id
Authorization: Bearer <token>
```

---

## Employee Management

### List Employees
```
GET /employees?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Employee
```
GET /employees/:id
Authorization: Bearer <token>
```

### Create Employee
```
POST /employees
Authorization: Bearer <token>
```

### Update Employee
```
PUT /employees/:id
Authorization: Bearer <token>
```

### Delete Employee
```
DELETE /employees/:id
Authorization: Bearer <token>
```

---

## Material/Part Management

### List Materials
```
GET /materials?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Material
```
GET /materials/:id
Authorization: Bearer <token>
```

### Create Material
```
POST /materials
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "partCode": "string",
  "descript": "string",
  "model": "string",
  "stand": "string",
  "dw": "string",
  "priceSell": number,
  "priceBuy": number,
  "quantity": number
}
```

### Update Material
```
PUT /materials/:id
Authorization: Bearer <token>
```

### Delete Material
```
DELETE /materials/:id
Authorization: Bearer <token>
```

---

## Repair Order Management

### List Repair Orders
```
GET /repair?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Repair Order
```
GET /repair/:id
Authorization: Bearer <token>
```

### Create Repair Order
```
POST /repair
Authorization: Bearer <token>
```

### Update Repair Order
```
PUT /repair/:id
Authorization: Bearer <token>
```

### Delete Repair Order (Soft Delete)
```
DELETE /repair/:id
Authorization: Bearer <token>
```

### Approve Repair Order
```
PUT /repair/:id/pass
Authorization: Bearer <token>
```

### Finish Repair Order
```
PUT /repair/:id/finish
Authorization: Bearer <token>
```

### Get Repair Order Items
```
GET /repair/:orderId/items
Authorization: Bearer <token>
```

### Add Repair Order Item
```
POST /repair/:orderId/items
Authorization: Bearer <token>
```

### Remove Repair Order Item
```
DELETE /repair/:orderId/items/:itemId
Authorization: Bearer <token>
```

---

## Stock Management

### List Stock
```
GET /stock?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Stock
```
GET /stock/:id
Authorization: Bearer <token>
```

### Adjust Stock
```
PUT /stock/:id/stock
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "type": "in|out|set",
  "quantity": number
}
```

### Export Stock
```
GET /stock/export
Authorization: Bearer <token>
```

---

## Outbound Management

### List Outbounds
```
GET /outbound?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Outbound
```
GET /outbound/:id
Authorization: Bearer <token>
```

### Create Outbound
```
POST /outbound
Authorization: Bearer <token>
```

### Update Outbound
```
PUT /outbound/:id
Authorization: Bearer <token>
```

### Approve Outbound (Deduct Stock)
```
PUT /outbound/:id/pass
Authorization: Bearer <token>
```

### Delete Outbound (Soft Delete)
```
DELETE /outbound/:id
Authorization: Bearer <token>
```

### Add Outbound Item
```
POST /outbound/:id/items
Authorization: Bearer <token>
```

### Remove Outbound Item
```
DELETE /outbound/:id/items/:itemId
Authorization: Bearer <token>
```

---

## Inbound Management

### List Inbounds
```
GET /inbound?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Inbound
```
GET /inbound/:id
Authorization: Bearer <token>
```

### Create Inbound
```
POST /inbound
Authorization: Bearer <token>
```

### Approve Inbound (Add Stock)
```
PUT /inbound/:id/pass
Authorization: Bearer <token>
```

---

## Stockout Management

### List Stockouts
```
GET /stockout?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Stockout
```
GET /stockout/:id
Authorization: Bearer <token>
```

### Create Stockout
```
POST /stockout
Authorization: Bearer <token>
```

### Approve Stockout (Deduct Stock)
```
PUT /stockout/:id/pass
Authorization: Bearer <token>
```

---

## Purchase Order Management

### List Purchases
```
GET /purchase?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Purchase
```
GET /purchase/:id
Authorization: Bearer <token>
```

### Create Purchase
```
POST /purchase
Authorization: Bearer <token>
```

### Update Purchase
```
PUT /purchase/:id
Authorization: Bearer <token>
```

### Approve Purchase
```
PUT /purchase/:id/pass
Authorization: Bearer <token>
```

---

## Purchase Inbound

### List Purchase Inbounds
```
GET /purchase-inbound?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Purchase Inbound
```
GET /purchase-inbound/:id
Authorization: Bearer <token>
```

### Create Purchase Inbound
```
POST /purchase-inbound
Authorization: Bearer <token>
```

### Approve Purchase Inbound (Add Stock)
```
PUT /purchase-inbound/:id/pass
Authorization: Bearer <token>
```

---

## Purchase Return

### List Purchase Returns
```
GET /purchase-return?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Purchase Return
```
GET /purchase-return/:id
Authorization: Bearer <token>
```

### Create Purchase Return
```
POST /purchase-return
Authorization: Bearer <token>
```

### Approve Purchase Return (Return Stock to Supplier)
```
PUT /purchase-return/:id/pass
Authorization: Bearer <token>
```

---

## Sales Management

### List Sales (Cash Sales)
```
GET /sales/cash?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Sale
```
GET /sales/cash/:id
Authorization: Bearer <token>
```

### Create Sale
```
POST /sales/cash
Authorization: Bearer <token>
```

### Approve Sale (Deduct Stock)
```
PUT /sales/cash/:id/pass
Authorization: Bearer <token>
```

---

## Dispatch Management

### List Dispatches
```
GET /dispatch?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Dispatch
```
GET /dispatch/:id
Authorization: Bearer <token>
```

### Create Dispatch
```
POST /dispatch
Authorization: Bearer <token>
```

### Approve Dispatch (Complete Repair)
```
PUT /dispatch/:id/pass
Authorization: Bearer <token>
```

---

## Check/Inventory Verification

### List Check Orders
```
GET /check?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Check Order
```
GET /check/:id
Authorization: Bearer <token>
```

### Create Check Order
```
POST /check
Authorization: Bearer <token>
```

### Approve Check Order (Adjust Inventory)
```
PUT /check/:id/pass
Authorization: Bearer <token>
```

### Get Check Items
```
GET /check/:id/content
Authorization: Bearer <token>
```

### Add Check Item
```
POST /check/:id/content
Authorization: Bearer <token>
```

### Update Check Item
```
PUT /check/:id/content/:itemId
Authorization: Bearer <token>
```

---

## Finance Management

### Get Payable
```
GET /finance/payable?page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Receivable
```
GET /finance/receivable?page=1&pageSize=20
Authorization: Bearer <token>
```

---

## Payment Management

### List Payments
```
GET /payment?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Payment
```
GET /payment/:id
Authorization: Bearer <token>
```

### Create Payment
```
POST /payment
Authorization: Bearer <token>
```

### Approve Payment
```
PUT /payment/:id/pass
Authorization: Bearer <token>
```

---

## Invoice Management

### List Invoices
```
GET /invoice?keyword=&page=1&pageSize=20
Authorization: Bearer <token>
```

### Get Invoice
```
GET /invoice/:id
Authorization: Bearer <token>
```

### Create Invoice
```
POST /invoice
Authorization: Bearer <token>
```

### Update Invoice
```
PUT /invoice/:id
Authorization: Bearer <token>
```

### Delete Invoice
```
DELETE /invoice/:id
Authorization: Bearer <token>
```

---

## Export Functions

### Export Cars
```
GET /export/cars
Authorization: Bearer <token>
```

### Export Materials
```
GET /export/materials
Authorization: Bearer <token>
```

### Export Customers
```
GET /export/customers
Authorization: Bearer <token>
```

### Export Suppliers
```
GET /export/suppliers
Authorization: Bearer <token>
```

### Export Employees
```
GET /export/employees
Authorization: Bearer <token>
```

### Export Repair Orders
```
GET /export/repair-orders
Authorization: Bearer <token>
```

### Export Users
```
GET /export/users
Authorization: Bearer <token>
```

---

## Audit Logs

### List Audit Logs
```
GET /audit?keyword=&module=&action=&page=1&pageSize=20
Authorization: Bearer <token>
```

---

## Dictionary

### Get Dictionary by Type
```
GET /dict/:type
Authorization: Bearer <token>
```

Types: `car_type`, `car_repair_type`, `employee_level`, `customer_type`, etc.

---

## Common Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| keyword | string | Search keyword |
| page | number | Page number (default: 1) |
| pageSize | number | Items per page (max: 100) |
| startDate | string | Start date (YYYY-MM-DD) |
| endDate | string | End date (YYYY-MM-DD) |

---

## Response Format

All APIs return the following format:

```json
{
  "code": 0,
  "message": "success",
  "data": { ... }
}
```

| Code | Description |
|------|-------------|
| 0 | Success |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Server Error |

---

## Pagination Response

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "items": [...],
    "total": 100,
    "page": 1,
    "pageSize": 20
  }
}
```
