import { Response, NextFunction } from 'express';
import { auditService, AuditLogData } from '../services/audit.service';

interface UserPayload {
  id: number
  username: string
  name?: string
}

interface AuditRequest {
  user?: UserPayload
  ip?: string
  connection?: { remoteAddress?: string }
  params?: Record<string, string>
  body?: Record<string, unknown>
}

export function auditAction(
  module: string,
  action: string,
  getTargetId?: (req: AuditRequest) => number | undefined,
  getTargetName?: (req: AuditRequest) => string | undefined,
  getDetail?: (req: AuditRequest) => string | undefined
) {
  return async (req: AuditRequest, res: Response, next: NextFunction) => {
    const originalSend = res.send.bind(res);
    
    res.send = (data: unknown) => {
      if (req.user && res.statusCode < 400) {
        const user = req.user as UserPayload;
        const logData: AuditLogData = {
          userId: user.id,
          userName: user.username,
          module,
          action,
          targetId: getTargetId?.(req),
          targetName: getTargetName?.(req),
          detail: getDetail?.(req),
          ip: req.ip || req.connection?.remoteAddress,
        };
        
        auditService.log(logData).catch(err => {
          console.error('Audit log error:', err);
        });
      }
      
      return originalSend(data);
    };
    
    next();
  };
}

export function createAuditMiddleware(module: string, action: string) {
  return auditAction(module, action);
}

export const AuditActions = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  AUDIT: 'audit',
  EXPORT: 'export',
  IMPORT: 'import',
  LOGIN: 'login',
  LOGOUT: 'logout',
} as const;

export const AuditModules = {
  USER: 'user',
  ROLE: 'role',
  PERMISSION: 'permission',
  CAR: 'car',
  REPAIR_ORDER: 'repair_order',
  MATERIAL: 'material',
  CUSTOMER: 'customer',
  SUPPLIER: 'supplier',
  EMPLOYEE: 'employee',
  STOCK: 'stock',
  AUDIT: 'audit',
} as const;