import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';

const router = Router();

const getListSchema = z.object({
  query: z.object({
    keyword: z.string().optional(),
    page: z.string().regex(/^\d+$/).optional(),
    pageSize: z.string().regex(/^\d+$/).optional(),
  }),
});

router.get('/', auth, validateRequest(getListSchema), async (req, res, next) => {
  try {
    const { keyword, page = '1', pageSize = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);

    const where: Record<string, unknown> = {};

    if (keyword) {
      where.OR = [
        { name: { contains: String(keyword) } },
        { code: { contains: String(keyword) } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.role.findMany({
        where,
        skip,
        take: Number(pageSize),
        orderBy: { id: 'asc' },
      }),
      prisma.role.count({ where }),
    ]);

    res.json({
      code: 0,
      message: 'success',
      data: {
        items,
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
    const role = await prisma.role.findUnique({
      where: { id: Number(id) },
      include: {
        rolePermissions: {
          include: {
            permission: true,
          },
        },
      },
    });

    if (!role) {
      return res.status(404).json({
        code: 404,
        message: '角色不存在',
        data: null,
      });
    }

    res.json({
      code: 0,
      message: 'success',
      data: {
        ...role,
        permissions: role.rolePermissions.map((rp: any) => rp.permission),
      },
    });
  } catch (error) {
    next(error);
  }
});

const createSchema = z.object({
  body: z.object({
    name: z.string().min(1, '角色名称不能为空'),
    code: z.string().min(1, '角色编码不能为空'),
    description: z.string().optional(),
  }),
});

router.post('/', auth, validateRequest(createSchema), async (req, res, next) => {
  try {
    const { name, code, description } = req.body;

    const existingRole = await prisma.role.findUnique({
      where: { code },
    });

    if (existingRole) {
      return res.status(400).json({
        code: 400,
        message: '角色编码已存在',
        data: null,
      });
    }

    const role = await prisma.role.create({
      data: { name, code, description },
    });

    res.json({
      code: 0,
      message: 'success',
      data: role,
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
    description: z.string().optional().nullable(),
    status: z.number().optional(),
  }),
});

router.put('/:id', auth, validateRequest(updateSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, status } = req.body;

    const role = await prisma.role.update({
      where: { id: Number(id) },
      data: { name, description, status },
    });

    res.json({
      code: 0,
      message: 'success',
      data: role,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (Number(id) === 1) {
      return res.status(400).json({
        code: 400,
        message: '不能删除超级管理员角色',
        data: null,
      });
    }

    await prisma.rolePermission.deleteMany({
      where: { roleId: Number(id) },
    });

    await prisma.role.delete({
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

const updatePermissionsSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/),
  }),
  body: z.object({
    permissionIds: z.array(z.number()),
  }),
});

router.put('/:id/permissions', auth, validateRequest(updatePermissionsSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { permissionIds } = req.body;

    await prisma.rolePermission.deleteMany({
      where: { roleId: Number(id) },
    });

    if (permissionIds.length > 0) {
      await prisma.rolePermission.createMany({
        data: permissionIds.map((permissionId: number) => ({
          roleId: Number(id),
          permissionId,
        })),
      });
    }

    res.json({
      code: 0,
      message: 'success',
      data: null,
    });
  } catch (error) {
    next(error);
  }
});

export default router;