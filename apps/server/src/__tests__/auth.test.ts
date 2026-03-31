import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';

vi.mock('../lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

const mockRequest = (headers: Record<string, string> = {}) => ({
  headers,
} as Request);

const mockResponse = () => {
  const res: Partial<Response> = {};
  res.status = vi.fn().mockReturnThis();
  res.json = vi.fn().mockReturnThis();
  return res as Response;
};

const mockNext = vi.fn();

describe('Auth Middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNext.mockClear();
  });

  describe('JWT Token Validation', () => {
    it('should reject request without authorization header', async () => {
      const { auth } = await import('../middleware/auth');
      const req = mockRequest({});
      const res = mockResponse();

      await auth(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
        message: '请先登录',
      }));
    });

    it('should reject request with invalid token format', async () => {
      const { auth } = await import('../middleware/auth');
      const req = mockRequest({ authorization: 'InvalidFormat token123' });
      const res = mockResponse();

      await auth(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
        message: '请先登录',
      }));
    });

    it('should reject request with invalid JWT token', async () => {
      const { auth } = await import('../middleware/auth');
      const req = mockRequest({ authorization: 'Bearer invalid.token.here' });
      const res = mockResponse();

      await auth(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
        message: '令牌无效或已过期',
      }));
    });

    it('should accept valid JWT token', async () => {
      const { prisma } = await import('../lib/prisma');
      const { auth } = await import('../middleware/auth');
      
      const token = jwt.sign({ userId: 1 }, process.env.JWT_SECRET || 'default-secret');
      const mockUser = {
        id: 1,
        username: 'admin',
        name: '管理员',
        roleId: 1,
        status: 1,
      }

      ;(prisma.user.findUnique as any).mockResolvedValue(mockUser);

      const req = mockRequest({ authorization: `Bearer ${token}` });
      const res = mockResponse();

      await auth(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(req.userId).toBe(1);
      expect(req.user).toEqual({
        id: 1,
        username: 'admin',
        name: '管理员',
        roleId: 1,
      });
    });

    it('should reject disabled user', async () => {
      const { prisma } = await import('../lib/prisma');
      const { auth } = await import('../middleware/auth');
      
      const token = jwt.sign({ userId: 1 }, process.env.JWT_SECRET || 'default-secret')

      ;(prisma.user.findUnique as any).mockResolvedValue({
        id: 1,
        username: 'admin',
        status: 0, // disabled
      });

      const req = mockRequest({ authorization: `Bearer ${token}` });
      const res = mockResponse();

      await auth(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
        message: '用户不存在或已被禁用',
      }));
    });

    it('should reject non-existent user', async () => {
      const { prisma } = await import('../lib/prisma');
      const { auth } = await import('../middleware/auth');
      
      const token = jwt.sign({ userId: 999 }, process.env.JWT_SECRET || 'default-secret')

      ;(prisma.user.findUnique as any).mockResolvedValue(null);

      const req = mockRequest({ authorization: `Bearer ${token}` });
      const res = mockResponse();

      await auth(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
        message: '用户不存在或已被禁用',
      }));
    });
  });

  describe('Optional Auth', () => {
    it('should pass without authorization header', async () => {
      const { optionalAuth } = await import('../middleware/auth');
      const req = mockRequest({});
      const res = mockResponse();

      await optionalAuth(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should set userId with valid token', async () => {
      const { optionalAuth } = await import('../middleware/auth');
      const token = jwt.sign({ userId: 1 }, process.env.JWT_SECRET || 'default-secret');
      const req = mockRequest({ authorization: `Bearer ${token}` });
      const res = mockResponse();

      await optionalAuth(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(req.userId).toBe(1);
    });
  });
});
