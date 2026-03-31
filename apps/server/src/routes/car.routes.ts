import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../middleware/validate';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

const getListSchema = z.object({
  query: z.object({
    keyword: z.string().optional(),
    page: z.string().regex(/^\d+$/).optional(),
    pageSize: z.string().regex(/^\d+$/).optional(),
  }),
});

const getByIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/),
  }),
});

router.get('/', auth, validateRequest(getListSchema), async (req, res, next) => {
  try {
    const { keyword, page = '1', pageSize = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);
    const maxPageSize = Math.min(Number(pageSize), 100);

    const where: Record<string, unknown> = {
      OR: [
        { ZfFlage: false },
        { ZfFlage: null },
      ],
    };

    if (keyword) {
      where.OR = [
        { CarNo: { contains: String(keyword) } },
        { Carman: { contains: String(keyword) } },
        { No_cj: { contains: String(keyword) } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.car_inf.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.car_inf.count({ where }),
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

router.get('/:id', auth, validateRequest(getByIdSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const car = await prisma.car_inf.findUnique({
      where: { id: Number(id) },
    });

    if (!car) {
      return res.status(404).json({
        code: 404,
        message: '车辆不存在',
        data: null,
      });
    }

    res.json({
      code: 0,
      message: 'success',
      data: car,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const car = await prisma.car_inf.create({
      data: req.body,
    });
    res.json({
      code: 0,
      message: 'success',
      data: car,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, validateRequest(getByIdSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const car = await prisma.car_inf.update({
      where: { id: Number(id) },
      data: req.body,
    });
    res.json({
      code: 0,
      message: 'success',
      data: car,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, validateRequest(getByIdSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.car_inf.update({
      where: { id: Number(id) },
      data: { ZfFlage: true },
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