import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';

const router = Router();

const DICT_TYPES: Record<string, { name: string; model: string; fieldName: string }> = {
  car_type: { name: '车辆类型', model: 'car_type', fieldName: 'Car_type' },
  carrepair_type: { name: '维修类型', model: 'carrepair_type', fieldName: 'Carrepair_type' },
  paymethod: { name: '付款方式', model: 'paymethod', fieldName: 'Paymethod' },
  invoicetype: { name: '发票类型', model: 'invoicetype', fieldName: 'Invoicetype' },
  customer_type: { name: '客户类型', model: 'customer_type', fieldName: 'Customer_type' },
  supplier_type: { name: '供应商类型', model: 'supplier_type', fieldName: 'Supplier_type' },
  department: { name: '部门', model: 'department', fieldName: 'Department' },
  dw: { name: '单位', model: 'dw', fieldName: 'Dw' },
};

router.get('/types', auth, async (req, res, next) => {
  try {
    const types = Object.entries(DICT_TYPES).map(([key, value]) => ({
      code: key,
      name: value.name,
    }));
    res.json({
      code: 0,
      message: 'success',
      data: types,
    });
  } catch (error) {
    next(error);
  }
});

const getListSchema = z.object({
  query: z.object({
    type: z.string(),
    keyword: z.string().optional(),
    page: z.string().regex(/^\d+$/).optional(),
    pageSize: z.string().regex(/^\d+$/).optional(),
  }),
});

router.get('/items', auth, validateRequest(getListSchema), async (req, res, next) => {
  try {
    const { type, keyword, page = '1', pageSize = '20' } = req.query;
    const dictConfig = DICT_TYPES[type as string];

    if (!dictConfig) {
      return res.status(400).json({
        code: 400,
        message: '无效的字典类型',
        data: null,
      });
    }

    const skip = (Number(page) - 1) * Number(pageSize);
    const where: Record<string, unknown> = {};

    if (keyword) {
      where[dictConfig.fieldName] = { contains: String(keyword) };
    }

    const model = prisma[dictConfig.model as keyof typeof prisma] as any;

    const [items, total] = await Promise.all([
      model.findMany({
        where,
        skip,
        take: Number(pageSize),
        orderBy: { id: 'asc' },
      }),
      model.count({ where }),
    ]);

    res.json({
      code: 0,
      message: 'success',
      data: {
        items: items.map((item: any) => ({
          id: item.id,
          name: item[dictConfig.fieldName],
          ...item,
        })),
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    });
  } catch (error) {
    next(error);
  }
});

const createSchema = z.object({
  body: z.object({
    type: z.string(),
    name: z.string().min(1, '名称不能为空'),
  }),
});

router.post('/items', auth, validateRequest(createSchema), async (req, res, next) => {
  try {
    const { type, name } = req.body;
    const dictConfig = DICT_TYPES[type];

    if (!dictConfig) {
      return res.status(400).json({
        code: 400,
        message: '无效的字典类型',
        data: null,
      });
    }

    const model = prisma[dictConfig.model as keyof typeof prisma] as any;

    const item = await model.create({
      data: {
        [dictConfig.fieldName]: name,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: item.id,
        name: item[dictConfig.fieldName],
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
    type: z.string(),
    name: z.string().min(1, '名称不能为空'),
  }),
});

router.put('/items/:id', auth, validateRequest(updateSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type, name } = req.body;
    const dictConfig = DICT_TYPES[type];

    if (!dictConfig) {
      return res.status(400).json({
        code: 400,
        message: '无效的字典类型',
        data: null,
      });
    }

    const model = prisma[dictConfig.model as keyof typeof prisma] as any;

    const item = await model.update({
      where: { id: Number(id) },
      data: {
        [dictConfig.fieldName]: name,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: item.id,
        name: item[dictConfig.fieldName],
      },
    });
  } catch (error) {
    next(error);
  }
});

const deleteSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/),
  }),
  query: z.object({
    type: z.string(),
  }),
});

router.delete('/items/:id', auth, validateRequest(deleteSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type } = req.query;
    const dictConfig = DICT_TYPES[type as string];

    if (!dictConfig) {
      return res.status(400).json({
        code: 400,
        message: '无效的字典类型',
        data: null,
      });
    }

    const model = prisma[dictConfig.model as keyof typeof prisma] as any;

    await model.delete({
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

export default router;