import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';

const router = Router();

const getListSchema = z.object({
  query: z.object({
    keyword: z.string().optional(),
    status: z.string().optional(),
    page: z.string().regex(/^\d+$/).optional(),
    pageSize: z.string().regex(/^\d+$/).optional(),
  }),
});

router.get('/', auth, validateRequest(getListSchema), async (req, res, next) => {
  try {
    const { keyword, status, page = '1', pageSize = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);

    const where: Record<string, unknown> = {};

    if (keyword) {
      where.OR = [
        { username: { contains: String(keyword) } },
        { name: { contains: String(keyword) } },
        { phone: { contains: String(keyword) } },
      ];
    }

    if (status !== undefined && status !== '') {
      where.status = Number(status);
    }

    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: Number(pageSize),
        orderBy: { id: 'desc' },
        include: {
          role: {
            select: { id: true, name: true },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    const users = items.map((user) => ({
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      status: user.status,
      roleId: user.roleId,
      roleName: user.role?.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }));

    res.json({
      code: 0,
      message: 'success',
      data: {
        items: users,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      include: {
        role: {
          select: { id: true, name: true },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在',
        data: null,
      });
    }

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        status: user.status,
        roleId: user.roleId,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

const createSchema = z.object({
  body: z.object({
    username: z.string().min(3, '用户名至少3个字符'),
    password: z.string().min(6, '密码至少6个字符'),
    name: z.string().optional(),
    email: z.string().email('邮箱格式不正确').optional().nullable(),
    phone: z.string().optional().nullable(),
    roleId: z.number().optional().nullable(),
  }),
});

router.post('/', auth, validateRequest(createSchema), async (req, res, next) => {
  try {
    const { username, password, name, email, phone, roleId } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return res.status(400).json({
        code: 400,
        message: '用户名已存在',
        data: null,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        name: name || username,
        email,
        phone,
        roleId: roleId || null,
        status: 1,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: user.id,
        username: user.username,
        name: user.name,
      },
    });
  } catch (error) {
    next(error);
  }
});

const updateSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/),
  }),
  body: z.object({
    name: z.string().optional(),
    email: z.string().email('邮箱格式不正确').optional().nullable(),
    phone: z.string().optional().nullable(),
    roleId: z.number().optional().nullable(),
    status: z.number().optional(),
  }),
});

router.put('/:id', auth, validateRequest(updateSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, phone, roleId, status } = req.body;

    const user = await prisma.user.update({
      where: { id: Number(id) },
      data: {
        name,
        email,
        phone,
        roleId: roleId === 0 ? null : roleId,
        status,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: user.id,
        username: user.username,
        name: user.name,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (Number(id) === req.userId) {
      return res.status(400).json({
        code: 400,
        message: '不能删除自己',
        data: null,
      });
    }

    await prisma.user.delete({
      where: { id: Number(id) },
    });

    res.json({
      code: 0,
      message: 'success',
      data: null,
    });
  } catch (error) {
    next(error);
  }
});

const resetPasswordSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/),
  }),
  body: z.object({
    newPassword: z.string().min(6, '密码至少6个字符'),
  }),
});

router.put('/:id/reset-password', auth, validateRequest(resetPasswordSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: Number(id) },
      data: { password: hashedPassword },
    });

    res.json({
      code: 0,
      message: '密码重置成功',
      data: null,
    });
  } catch (error) {
    next(error);
  }
});

export default router;