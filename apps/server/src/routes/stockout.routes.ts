import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const { keyword, orderNo, page = '1', pageSize = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);
    const maxPageSize = Math.min(Number(pageSize), 100);

    const where: Record<string, unknown> = {
      OR: [
        { ZfFlage: false },
        { ZfFlage: null },
      ],
    };

    if (keyword || orderNo) {
      const orConditions: Array<Record<string, unknown>> = [];
      if (keyword) {
        orConditions.push({ FactsoNo: { contains: String(keyword) } });
        orConditions.push({ Worker: { contains: String(keyword) } });
      }
      if (orderNo) {
        orConditions.push({ FactNo: { contains: String(orderNo) } });
      }
      if (orConditions.length > 0) {
        where.OR = orConditions;
      }
    }

    const [items, total] = await Promise.all([
      prisma.carrepairstockout.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.carrepairstockout.count({ where }),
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
    const stockout = await prisma.carrepairstockout.findUnique({
      where: { id: Number(id) },
    });

    if (!stockout) {
      return res.status(404).json({
        code: 404,
        message: '领料单不存在',
        data: null,
      });
    }

    res.json({
      code: 0,
      message: 'success',
      data: stockout,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { body } = req;
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    
    const maxItem = await prisma.carrepairstockout.findFirst({
      orderBy: { id: 'desc' },
      select: { FactsoNo: true },
    });
    let nextNo = 1;
    if (maxItem?.FactsoNo && maxItem.FactsoNo.includes(dateStr.slice(0, 8))) {
      const lastNo = parseInt(maxItem.FactsoNo.slice(-4), 10);
      if (!isNaN(lastNo)) {nextNo = lastNo + 1;}
    }
    const factsoNo = `LL${dateStr}${String(nextNo).padStart(4, '0')}`;

    const stockout = await prisma.carrepairstockout.create({
      data: {
        FactsoNo: factsoNo,
        FactsoDate: date.toISOString().split('T')[0],
        FactNo: body.factNo || null,
        Department_N: body.departmentId || null,
        Worker: body.worker || '',
        Operator: body.operator || req.user?.name || req.user?.username || '管理员',
        Bz: body.bz || '',
        ZfFlage: false,
        Flage_pass: false,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: stockout,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { body } = req;
    
    const updateData: Record<string, unknown> = {};
    if (body.factNo !== undefined) {updateData.FactNo = body.factNo;}
    if (body.worker !== undefined) {updateData.Worker = body.worker;}
    if (body.bz !== undefined) {updateData.Bz = body.bz;}

    const stockout = await prisma.carrepairstockout.update({
      where: { id: Number(id) },
      data: updateData,
    });
    res.json({
      code: 0,
      message: 'success',
      data: stockout,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/pass', auth, async (req, res, next) => {
  try {
    const { id } = req.params;

    const stockout = await prisma.carrepairstockout.findUnique({
      where: { id: Number(id) },
    });

    if (!stockout) {
      return res.status(404).json({
        code: 404,
        message: '领料单不存在',
        data: null,
      });
    }

    if (stockout.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '该领料单已审核',
        data: null,
      });
    }

    const items = await prisma.$queryRaw`
      SELECT * FROM carrepairstockoutcontent WHERE FactsoNo = ${stockout.FactsoNo}
    ` as any[];

    if (!items || items.length === 0) {
      return res.status(400).json({
        code: 400,
        message: '领料单没有明细',
        data: null,
      });
    }

    for (const item of items) {
      if (item.Part_code && item.Quantity) {
        const part = await prisma.partinf.findFirst({
          where: { Part_code: item.Part_code },
        });
        if (!part) {
          return res.status(400).json({
            code: 400,
            message: `配件 ${item.Part_code} 不存在`,
            data: null,
          });
        }
        const currentQty = Number(part.Quantity) || 0;
        const deductQty = Number(item.Quantity);
        if (currentQty < deductQty) {
          return res.status(400).json({
            code: 400,
            message: `配件 ${part.Descript || item.Part_code} 库存不足，当前库存: ${currentQty}, 需要: ${deductQty}`,
            data: null,
          });
        }
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      for (const item of items) {
        if (item.Part_code && item.Quantity) {
          const part = await tx.partinf.findFirst({
            where: { Part_code: item.Part_code },
          });
          if (part) {
            await tx.partinf.update({
              where: { id: part.id },
              data: { Quantity: Number(part.Quantity || 0) - Number(item.Quantity) },
            });
          }
        }
      }

      const updated = await tx.carrepairstockout.update({
        where: { id: Number(id) },
        data: {
          Flage_pass: true,
          Operator_pass: req.body?.operator || req.user?.name || req.user?.username || '管理员',
          Date_pass: new Date().toISOString().split('T')[0],
        },
      });

      return updated;
    });

    res.json({
      code: 0,
      message: '审核成功，库存已扣减',
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.carrepairstockout.update({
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