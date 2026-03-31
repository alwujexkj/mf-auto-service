import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface AuditLogData {
  userId?: number
  userName?: string
  module: string
  action: string
  targetId?: number
  targetName?: string
  detail?: string
  ip?: string
}

export const auditService = {
  async log(data: AuditLogData) {
    try {
      await prisma.auditLog.create({
        data: {
          userId: data.userId,
          userName: data.userName,
          module: data.module,
          action: data.action,
          targetId: data.targetId,
          targetName: data.targetName,
          detail: data.detail,
          ip: data.ip,
        },
      });
    } catch (error) {
      console.error('Audit log error:', error);
    }
  },

  async list(params: {
    page?: number
    pageSize?: number
    userId?: number
    module?: string
    action?: string
    startDate?: string
    endDate?: string
  }) {
    const { page = 1, pageSize = 20, userId, module, action, startDate, endDate } = params;
    
    const where: any = {};
    if (userId) {where.userId = userId;}
    if (module) {where.module = { contains: module };}
    if (action) {where.action = { contains: action };}
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {where.createdAt.gte = new Date(startDate);}
      if (endDate) {where.createdAt.lte = new Date(endDate + 'T23:59:59');}
    }

    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { items, total, page, pageSize };
  },

  async getUserLogs(userId: number, page = 1, pageSize = 20) {
    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.auditLog.count({ where: { userId } }),
    ]);

    return { items, total, page, pageSize };
  },

  async getStats(startDate?: string, endDate?: string) {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {where.createdAt.gte = new Date(startDate);}
      if (endDate) {where.createdAt.lte = new Date(endDate + 'T23:59:59');}
    }

    const [totalLogs, byModule, byAction] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.groupBy({
        by: ['module'],
        where,
        _count: { id: true },
      }),
      prisma.auditLog.groupBy({
        by: ['action'],
        where,
        _count: { id: true },
      }),
    ]);

    return {
      totalLogs,
      byModule: byModule.map(m => ({ module: m.module, count: m._count.id })),
      byAction: byAction.map(a => ({ action: a.action, count: a._count.id })),
    };
  },
};