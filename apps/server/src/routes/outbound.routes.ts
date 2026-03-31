import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const { keyword, startDate, endDate, page = '1', pageSize = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);
    const maxPageSize = Math.min(Number(pageSize), 100);

    const where: Record<string, unknown> = {
      OR: [
        { ZfFlage: false },
        { ZfFlage: null },
      ],
    };

    if (keyword) {
      where.AND = [
        ...(where.OR ? [{ OR: where.OR }] : []),
        {
          OR: [
            { OutboundNo: { contains: String(keyword) } },
            { Worker: { contains: String(keyword) } },
          ],
        },
      ];
      delete where.OR;
    }

    if (startDate || endDate) {
      const dateConditions: Record<string, unknown>[] = [];
      if (startDate) {dateConditions.push({ OutboundDate: { gte: String(startDate) } });}
      if (endDate) {dateConditions.push({ OutboundDate: { lte: String(endDate) } });}
      where.AND = [
        ...(Array.isArray(where.AND) ? where.AND : []),
        ...dateConditions,
      ];
    }

    const [items, total] = await Promise.all([
      prisma.outbound.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
        include: {
          items: true,
        },
      }),
      prisma.outbound.count({ where }),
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
    const outbound = await prisma.outbound.findUnique({
      where: { id: Number(id) },
      include: {
        items: true,
      },
    });

    if (!outbound) {
      return res.status(404).json({
        code: 404,
        message: '出库单不存在',
        data: null,
      });
    }

    res.json({
      code: 0,
      message: 'success',
      data: outbound,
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
    
    const maxItem = await prisma.outbound.findFirst({
      orderBy: { id: 'desc' },
      select: { OutboundNo: true },
    });
    let nextNo = 1;
    if (maxItem?.OutboundNo && maxItem.OutboundNo.includes(dateStr.slice(0, 8))) {
      const lastNo = parseInt(maxItem.OutboundNo.slice(-4), 10);
      if (!isNaN(lastNo)) {nextNo = lastNo + 1;}
    }
    const outboundNo = `CK${dateStr}${String(nextNo).padStart(4, '0')}`;

    const outbound = await prisma.outbound.create({
      data: {
        OutboundNo: outboundNo,
        OutboundDate: date.toISOString().split('T')[0],
        Worker: body.worker || '',
        Department_N: body.departmentId || null,
        Operator: body.operator || req.user?.name || req.user?.username || '管理员',
        Bz: body.bz || '',
        ZfFlage: false,
        Flage_pass: false,
        items: body.items && body.items.length > 0 ? {
          create: body.items.map((item: { partCode?: string; descript?: string; quantity?: number; price?: number; amount?: number }) => ({
            Part_code: item.partCode || '',
            Descript: item.descript || '',
            Quantity: item.quantity || 0,
            Price: item.price || 0,
            Amount: item.amount || 0,
          })),
        } : undefined,
      },
      include: {
        items: true,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: outbound,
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
    if (body.worker !== undefined) {updateData.Worker = body.worker;}
    if (body.departmentId !== undefined) {updateData.Department_N = body.departmentId;}
    if (body.bz !== undefined) {updateData.Bz = body.bz;}

    const outbound = await prisma.outbound.update({
      where: { id: Number(id) },
      data: updateData,
      include: {
        items: true,
      },
    });
    res.json({
      code: 0,
      message: 'success',
      data: outbound,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/pass', auth, async (req, res, next) => {
  try {
    const { id } = req.params;

    const outbound = await prisma.outbound.findUnique({
      where: { id: Number(id) },
      include: { items: true },
    });

    if (!outbound) {
      return res.status(404).json({ code: 404, message: '出库单不存在', data: null });
    }

    if (outbound.Flage_pass) {
      return res.status(400).json({ code: 400, message: '该出库单已审核', data: null });
    }

    if (!outbound.items || outbound.items.length === 0) {
      return res.status(400).json({ code: 400, message: '出库单没有明细', data: null });
    }

    for (const item of outbound.items) {
      if (item.Part_code && item.Quantity) {
        const part = await prisma.partinf.findFirst({
          where: { Part_code: item.Part_code },
        });
        if (!part) {
          return res.status(400).json({
            code: 400,
            message: `配件编码 ${item.Part_code} 不存在`,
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
      const updated = await tx.outbound.update({
        where: { id: Number(id) },
        data: {
          Flage_pass: true,
          Operator_pass: req.body?.operator || req.user?.name || req.user?.username || '管理员',
          Date_pass: new Date().toISOString().split('T')[0],
        },
        include: { items: true },
      });

      for (const item of outbound.items) {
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

      return updated;
    });

    res.json({ code: 0, message: '审核成功，库存已扣减', data: result });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.outbounditem.deleteMany({
      where: { Outbound_N: Number(id) },
    });
    await prisma.outbound.update({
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

router.post('/:id/items', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { body } = req;

    const item = await prisma.outbounditem.create({
      data: {
        Outbound_N: Number(id),
        Part_code: body.partCode || '',
        Descript: body.descript || '',
        Quantity: body.quantity || 0,
        Price: body.price || 0,
        Amount: body.amount || 0,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: item,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id/items/:itemId', auth, async (req, res, next) => {
  try {
    const { itemId } = req.params;
    await prisma.outbounditem.delete({
      where: { id: Number(itemId) },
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