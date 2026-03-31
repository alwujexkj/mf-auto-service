import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const { keyword, page = '1', pageSize = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);
    const maxPageSize = Math.min(Number(pageSize), 100);

    const where: Record<string, unknown> = {};

    if (keyword) {
      where.OR = [
        { Supplier: { contains: String(keyword) } },
        { Code: { contains: String(keyword) } },
        { Pinyin: { contains: String(keyword) } },
        { Man: { contains: String(keyword) } },
        { Tel: { contains: String(keyword) } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.supplier.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.supplier.count({ where }),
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
    const supplier = await prisma.supplier.findUnique({
      where: { id: Number(id) },
    });

    if (!supplier) {
      return res.status(404).json({
        code: 404,
        message: '供应商不存在',
        data: null,
      });
    }

    res.json({
      code: 0,
      message: 'success',
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const supplier = await prisma.supplier.create({
      data: req.body,
    });
    res.json({
      code: 0,
      message: 'success',
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const supplier = await prisma.supplier.update({
      where: { id: Number(id) },
      data: req.body,
    });
    res.json({
      code: 0,
      message: 'success',
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.supplier.delete({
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