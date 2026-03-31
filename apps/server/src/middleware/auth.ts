import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { UnauthorizedError } from './error';

interface AuthUser {
  id: number
  username: string
  name: string
  roleId?: number
}

declare module 'express' {
  interface Request {
    userId?: number
    user?: AuthUser
  }
}

export const auth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('请先登录');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new UnauthorizedError('令牌无效');
    }

    const secret = process.env.JWT_SECRET || 'default-secret';
    const decoded = jwt.verify(token, secret) as { userId: number };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user || user.status !== 1) {
      throw new UnauthorizedError('用户不存在或已被禁用');
    }

    req.userId = decoded.userId;
    req.user = {
      id: user.id,
      username: user.username,
      name: user.name || user.username,
      roleId: user.roleId || undefined,
    };
    
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new UnauthorizedError('令牌无效或已过期'));
    } else {
      next(error);
    }
  }
};

export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      if (token) {
        const secret = process.env.JWT_SECRET || 'default-secret';
        const decoded = jwt.verify(token, secret) as { userId: number };
        req.userId = decoded.userId;
      }
    }
    next();
  } catch {
    next();
  }
};

export const checkPermission = (permissionCode: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('未授权访问');
      }

      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        include: {
          role: true,
        },
      });

      if (!user) {
        throw new UnauthorizedError('用户不存在');
      }

      // Super admin (roleId = 1) has all permissions
      if (user.roleId === 1) {
        return next();
      }

      if (!user.roleId) {
        throw new UnauthorizedError('无权限访问');
      }

      const rolePermissions = await prisma.rolePermission.findMany({
        where: { roleId: user.roleId },
        include: {
          permission: true,
        },
      });

      const hasPermission = rolePermissions.some(
        (rp) => rp.permission?.code === permissionCode
      );

      if (!hasPermission) {
        throw new UnauthorizedError('无权限执行此操作');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};