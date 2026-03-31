import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { validateRequest } from '../middleware/validate';
import { auth } from '../middleware/auth';
import { UnauthorizedError } from '../middleware/error';

const router = Router();

const loginSchema = z.object({
  body: z.object({
    username: z.string().min(1, '用户名不能为空'),
    password: z.string().min(1, '密码不能为空'),
  }),
});

router.post('/login', validateRequest(loginSchema), async (req, res, next) => {
  try {
    const { username, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { username },
      include: { role: true },
    });

    if (!user) {
      throw new UnauthorizedError('用户名或密码错误');
    }

    if (user.status !== 1) {
      throw new UnauthorizedError('账户已被禁用');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new UnauthorizedError('用户名或密码错误');
    }

    const secret = process.env.JWT_SECRET || 'default-secret';
    const token = jwt.sign(
      { userId: user.id },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as jwt.SignOptions
    );

    res.json({
      code: 0,
      message: 'success',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name || user.username,
          email: user.email,
          phone: user.phone,
          roleId: user.roleId,
          roleName: user.role?.name,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/profile', auth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: {
        role: {
          include: {
            rolePermissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedError('用户不存在');
    }

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: user.id,
        username: user.username,
        name: user.name || user.username,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        roleId: user.roleId,
        roleName: user.role?.name,
        permissions: user.role?.rolePermissions?.map((rp: any) => rp.permission.code) || [],
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', (_req, res) => {
  res.json({
    code: 0,
    message: 'success',
    data: null,
  });
});

router.post('/change-password', auth, async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    
    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        code: 400,
        message: '旧密码和新密码不能为空',
        data: null,
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.userId },
    });

    if (!user) {
      throw new UnauthorizedError('用户不存在');
    }

    const isValidPassword = await bcrypt.compare(oldPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({
        code: 400,
        message: '旧密码错误',
        data: null,
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: req.userId },
      data: { password: hashedPassword },
    });

    res.json({
      code: 0,
      message: '密码修改成功',
      data: null,
    });
  } catch (error) {
    next(error);
  }
});

export default router;