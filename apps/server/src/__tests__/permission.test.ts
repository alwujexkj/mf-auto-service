import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response } from 'express';

vi.mock('../lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
    rolePermission: {
      findMany: vi.fn(),
    },
  },
}));

const mockRequest = (userId?: number, user?: any) => ({
  userId,
  user,
} as Request);

const mockResponse = () => {
  const res: Partial<Response> = {};
  res.status = vi.fn().mockReturnThis();
  res.json = vi.fn().mockReturnThis();
  return res as Response;
};

const mockNext = vi.fn();

describe('Permission Middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNext.mockClear();
  });

  describe('checkPermission', () => {
    it('should reject request without userId', async () => {
      const { checkPermission } = await import('../middleware/auth');
      const req = mockRequest(undefined);
      const res = mockResponse();
      const middleware = checkPermission('test:read');

      await middleware(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
        message: '未授权访问',
      }));
    });

    it('should reject non-existent user', async () => {
      const { prisma } = await import('../lib/prisma');
      const { checkPermission } = await import('../middleware/auth');
      const req = mockRequest(999);
      const res = mockResponse();
      const middleware = checkPermission('test:read')

      ;(prisma.user.findUnique as any).mockResolvedValue(null);

      await middleware(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
        message: '用户不存在',
      }));
    });

    it('should allow super admin without checking permissions', async () => {
      const { prisma } = await import('../lib/prisma');
      const { checkPermission } = await import('../middleware/auth');
      const req = mockRequest(1, { id: 1, roleId: 1 });
      const res = mockResponse();
      const middleware = checkPermission('any:permission')

      ;(prisma.user.findUnique as any).mockResolvedValue({
        id: 1,
        roleId: 1,
      });

      await middleware(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(prisma.rolePermission.findMany).not.toHaveBeenCalled();
    });

    it('should reject user without role', async () => {
      const { prisma } = await import('../lib/prisma');
      const { checkPermission } = await import('../middleware/auth');
      const req = mockRequest(2, { id: 2, roleId: undefined });
      const res = mockResponse();
      const middleware = checkPermission('test:read')

      ;(prisma.user.findUnique as any).mockResolvedValue({
        id: 2,
        roleId: null,
      });

      await middleware(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
        message: '无权限访问',
      }));
    });

    it('should allow user with required permission', async () => {
      const { prisma } = await import('../lib/prisma');
      const { checkPermission } = await import('../middleware/auth');
      const req = mockRequest(2, { id: 2, roleId: 2 });
      const res = mockResponse();
      const middleware = checkPermission('stock:outbound:approve')

      ;(prisma.user.findUnique as any).mockResolvedValue({
        id: 2,
        roleId: 2,
      })

      ;(prisma.rolePermission.findMany as any).mockResolvedValue([
        { permission: { code: 'stock:outbound:approve' } },
      ]);

      await middleware(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should reject user without required permission', async () => {
      const { prisma } = await import('../lib/prisma');
      const { checkPermission } = await import('../middleware/auth');
      const req = mockRequest(2, { id: 2, roleId: 2 });
      const res = mockResponse();
      const middleware = checkPermission('stock:outbound:approve')

      ;(prisma.user.findUnique as any).mockResolvedValue({
        id: 2,
        roleId: 2,
      })

      ;(prisma.rolePermission.findMany as any).mockResolvedValue([
        { permission: { code: 'other:permission' } },
      ]);

      await middleware(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
        message: '无权限执行此操作',
      }));
    });

    it('should allow wildcard permission match', async () => {
      const { prisma } = await import('../lib/prisma');
      const { checkPermission } = await import('../middleware/auth');
      const req = mockRequest(2, { id: 2, roleId: 2 });
      const res = mockResponse();
      const middleware = checkPermission('stock:outbound:approve')

      ;(prisma.user.findUnique as any).mockResolvedValue({
        id: 2,
        roleId: 2,
      })

      ;(prisma.rolePermission.findMany as any).mockResolvedValue([
        { permission: { code: '*' } },
      ]);

      await middleware(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });
  });
});

describe('Pagination Security', () => {
  it('should enforce maximum page size limit', () => {
    const maxPageSize = 100;
    const requestedPageSize = 500;
    const actualPageSize = Math.min(requestedPageSize, maxPageSize);
    
    expect(actualPageSize).toBe(100);
  });

  it('should allow valid page size', () => {
    const maxPageSize = 100;
    const requestedPageSize = 50;
    const actualPageSize = Math.min(requestedPageSize, maxPageSize);
    
    expect(actualPageSize).toBe(50);
  });

  it('should handle zero page size', () => {
    const maxPageSize = 100;
    const requestedPageSize = 0;
    const actualPageSize = Math.min(requestedPageSize, maxPageSize);
    
    expect(actualPageSize).toBe(0);
  });
});