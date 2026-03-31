import { Request } from 'express';
import { prisma } from '../lib/prisma';

function escapeCSV(str: string | null | undefined | number): string {
  if (str === null || str === undefined) {return '';}
  const s = String(str);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function arrayToCSV(headers: string[], rows: any[][]): string {
  const headerLine = headers.join(',');
  const dataLines = rows.map(row => row.map(escapeCSV).join(','));
  return [headerLine, ...dataLines].join('\n');
}

function formatDate(date: Date | string | null | undefined): string {
  if (!date) {return '';}
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('zh-CN');
}

export const exportService = {
  async exportCars(req: Request) {
    const { keyword } = req.query;
    const where: any = { ZfFlage: false };
    if (keyword) {
      where.OR = [
        { CarNo: { contains: keyword as string } },
        { Man: { contains: keyword as string } },
        { Descript: { contains: keyword as string } },
      ];
    }

    const items = await prisma.car_inf.findMany({ where, orderBy: { id: 'desc' } });
    
    const headers = ['ID', '车牌号', '车型', '颜色', '发动机号', '车主', '联系电话', '备注'];
    const rows = items.map((item: any) => [
      item.id,
      item.CarNo || '',
      item.Model || '',
      item.Color || '',
      item.No_fdj || '',
      item.Carman || '',
      item.Tel || '',
      item.Bz || '',
    ]);

    return { filename: 'cars.csv', content: arrayToCSV(headers, rows) };
  },

  async exportMaterials(req: Request) {
    const { keyword } = req.query;
    const where: any = {};
    if (keyword) {
      where.OR = [
        { Part_code: { contains: keyword as string } },
        { Descript: { contains: keyword as string } },
      ];
    }

    const items = await prisma.partinf.findMany({ where, orderBy: { id: 'desc' } });
    
    const headers = ['ID', '配件编码', '名称', '单位', '数量', '进价', '售价'];
    const rows = items.map((item: any) => [
      item.id,
      item.Part_code || '',
      item.Descript || '',
      item.Dw || '',
      item.Quantity || 0,
      item.Buy_price || 0,
      item.Sell_price || 0,
    ]);

    return { filename: 'materials.csv', content: arrayToCSV(headers, rows) };
  },

  async exportCustomers(req: Request) {
    const { keyword } = req.query;
    const where: any = {};
    if (keyword) {
      where.OR = [
        { Customer: { contains: keyword as string } },
        { Man: { contains: keyword as string } },
        { Mp: { contains: keyword as string } },
      ];
    }

    const items = await prisma.customer.findMany({ where, orderBy: { id: 'desc' } });
    
    const headers = ['ID', '客户名称', '联系人', '手机', '电话', '地址', '备注'];
    const rows = items.map((item: any) => [
      item.id,
      item.Customer || '',
      item.Man || '',
      item.Mp || '',
      item.Tel || '',
      item.Address || '',
      item.Note || '',
    ]);

    return { filename: 'customers.csv', content: arrayToCSV(headers, rows) };
  },

  async exportSuppliers(req: Request) {
    const { keyword } = req.query;
    const where: any = {};
    if (keyword) {
      where.OR = [
        { Supplier: { contains: keyword as string } },
        { Man: { contains: keyword as string } },
        { Mp: { contains: keyword as string } },
      ];
    }

    const items = await prisma.supplier.findMany({ where, orderBy: { id: 'desc' } });
    
    const headers = ['ID', '供应商名称', '联系人', '手机', '电话', '地址', '备注'];
    const rows = items.map((item: any) => [
      item.id,
      item.Supplier || '',
      item.Man || '',
      item.Mp || '',
      item.Tel || '',
      item.Address || '',
      item.Note || '',
    ]);

    return { filename: 'suppliers.csv', content: arrayToCSV(headers, rows) };
  },

  async exportEmployees(req: Request) {
    const { keyword, departmentId } = req.query;
    const where: any = {};
    if (keyword) {
      where.OR = [
        { Name: { contains: keyword as string } },
        { E_code: { contains: keyword as string } },
      ];
    }
    if (departmentId) {where.Department_N = parseInt(departmentId as string);}

    const items = await prisma.employee.findMany({ where, orderBy: { id: 'desc' } });
    
    const headers = ['ID', '工号', '姓名', '性别', '部门ID', '职位', '电话', '入职日期'];
    const rows = items.map((item: any) => [
      item.id,
      item.E_code || '',
      item.Name || '',
      item.Sex || '',
      item.Department_N || '',
      item.Zw || '',
      item.Tel || '',
      item.BeginDate || '',
    ]);

    return { filename: 'employees.csv', content: arrayToCSV(headers, rows) };
  },

  async exportRepairOrders(req: Request) {
    const { keyword, status } = req.query;
    const where: any = { ZfFlage: false };
    if (keyword) {
      where.OR = [
        { OrderNo: { contains: keyword as string } },
        { OrderDate: { contains: keyword as string } },
      ];
    }
    if (status !== undefined && status !== '') {
      where.Flage_finish = status === 'finished';
    }

    const items = await prisma.carrepairorder.findMany({ where, orderBy: { id: 'desc' } });
    
    const headers = ['ID', '工单号', '日期', '车牌ID', '送修人', '状态', '备注'];
    const rows = items.map((item: any) => [
      item.id,
      item.OrderNo || '',
      item.OrderDate || '',
      item.Car_inf_N || '',
      item.Man_send || '',
      item.Flage_finish ? '已完成' : '进行中',
      item.Bz || '',
    ]);

    return { filename: 'repair_orders.csv', content: arrayToCSV(headers, rows) };
  },

  async exportUsers(req: Request) {
    const { keyword, status } = req.query;
    const where: any = {};
    if (keyword) {
      where.OR = [
        { username: { contains: keyword as string } },
        { name: { contains: keyword as string } },
      ];
    }
    if (status !== undefined && status !== '') {
      where.status = parseInt(status as string);
    }

    const items = await prisma.user.findMany({
      where,
      include: { role: true },
      orderBy: { id: 'asc' },
    });
    
    const headers = ['ID', '用户名', '姓名', '邮箱', '手机', '角色', '状态', '创建时间'];
    const rows = items.map((item: any) => [
      item.id,
      item.username,
      item.name || '',
      item.email || '',
      item.phone || '',
      item.role?.name || '未分配',
      item.status === 1 ? '启用' : '禁用',
      formatDate(item.createdAt),
    ]);

    return { filename: 'users.csv', content: arrayToCSV(headers, rows) };
  },

  async exportAuditLogs(req: Request) {
    const { userId, module, action, startDate, endDate } = req.query;
    const where: any = {};
    if (userId) {where.userId = parseInt(userId as string);}
    if (module) {where.module = { contains: module as string };}
    if (action) {where.action = { contains: action as string };}
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {where.createdAt.gte = new Date(startDate as string);}
      if (endDate) {where.createdAt.lte = new Date(endDate as string + 'T23:59:59');}
    }

    const items = await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 10000,
    });
    
    const headers = ['ID', '用户ID', '用户名', '模块', '操作', '目标ID', '目标名称', '详情', 'IP', '时间'];
    const rows = items.map((item: any) => [
      item.id,
      item.userId || '',
      item.userName || '',
      item.module,
      item.action,
      item.targetId || '',
      item.targetName || '',
      item.detail || '',
      item.ip || '',
      formatDate(item.createdAt),
    ]);

    return { filename: 'audit_logs.csv', content: arrayToCSV(headers, rows) };
  },
};