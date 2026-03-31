import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const { keyword, startDate, endDate, page = '1', pageSize = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);
    const maxPageSize = Math.min(Number(pageSize), 100);

    const where: Record<string, unknown> = { ZfFlage: false };

    if (keyword) {
      where.PdNo = { contains: String(keyword) };
    }

    if (startDate || endDate) {
      where.PdDate = {};
      if (startDate) {(where.PdDate as Record<string, unknown>).gte = String(startDate);}
      if (endDate) {(where.PdDate as Record<string, unknown>).lte = String(endDate);}
    }

    const [items, total] = await Promise.all([
      prisma.stockpd.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.stockpd.count({ where }),
    ]);

    const storageIds = items.filter(item => item.Storage_inf_N).map(item => item.Storage_inf_N);
    const storages = storageIds.length > 0
      ? await prisma.storage_inf.findMany({ where: { id: { in: storageIds as number[] } } })
      : [];

    const itemsWithStorage = items.map(item => ({
      ...item,
      storageName: storages.find((s: any) => s.id === item.Storage_inf_N)?.Storage || '',
    }));

    res.json({
      code: 0,
      message: 'success',
      data: { items: itemsWithStorage, total, page: Number(page), pageSize: Number(pageSize) },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const check = await prisma.stockpd.findUnique({
      where: { id: Number(id) },
    });

    if (!check) {
      return res.status(404).json({ code: 404, message: '盘点单不存在', data: null });
    }

    let storage = null;
    if (check.Storage_inf_N) {
      storage = await prisma.storage_inf.findUnique({ where: { id: check.Storage_inf_N } });
    }

    const items = await prisma.stockpdcontent.findMany({
      where: { Stockpd_N: Number(id) },
      orderBy: { id: 'asc' },
    });

    res.json({
      code: 0,
      message: 'success',
      data: { ...check, storageName: storage?.Storage || '', items },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { pdNo, pdDate, storageId, operator, bz } = req.body;

    const count = await prisma.stockpd.count();
    const generatePdNo = pdNo || `PD${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${String(count + 1).padStart(4, '0')}`;

    const check = await prisma.stockpd.create({
      data: {
        PdNo: generatePdNo,
        PdDate: pdDate || new Date().toISOString().slice(0, 10),
        Storage_inf_N: storageId,
        Operator: operator,
        Bz: bz,
        ZfFlage: false,
        Flage_pass: false,
      },
    });

    res.json({ code: 0, message: 'success', data: check });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { pdDate, storageId, operator, bz } = req.body;

    const check = await prisma.stockpd.findUnique({ where: { id: Number(id) } });
    if (!check) {
      return res.status(404).json({ code: 404, message: '盘点单不存在', data: null });
    }

    if (check.Flage_pass) {
      return res.status(400).json({ code: 400, message: '已审核的盘点单不能修改', data: null });
    }

    const updateData: Record<string, unknown> = {};
    if (pdDate !== undefined) {updateData.PdDate = pdDate;}
    if (storageId !== undefined) {updateData.Storage_inf_N = storageId;}
    if (operator !== undefined) {updateData.Operator = operator;}
    if (bz !== undefined) {updateData.Bz = bz;}

    const updated = await prisma.stockpd.update({
      where: { id: Number(id) },
      data: updateData,
    });

    res.json({ code: 0, message: 'success', data: updated });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/pass', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { operator } = req.body;

    const check = await prisma.stockpd.findUnique({ where: { id: Number(id) } });
    if (!check) {
      return res.status(404).json({ code: 404, message: '盘点单不存在', data: null });
    }

    if (check.Flage_pass) {
      return res.status(400).json({ code: 400, message: '该盘点单已审核', data: null });
    }

    const items = await prisma.stockpdcontent.findMany({
      where: { Stockpd_N: Number(id) },
    });

    if (!items || items.length === 0) {
      return res.status(400).json({ code: 400, message: '盘点单没有明细，请先添加盘点明细', data: null });
    }

    const result = await prisma.$transaction(async (tx) => {
      for (const item of items) {
        if (item.Part_code) {
          const expected = parseFloat(String(item.Quantity_expected || '0'));
          const actual = parseFloat(String(item.Quantity_actual || '0'));
          const diff = actual - expected;
          if (diff !== 0) {
            await tx.$executeRawUnsafe(
              'UPDATE partinf SET "Quantity" = COALESCE("Quantity"::decimal, 0) + $1 WHERE "Part_code" = $2',
              diff,
              item.Part_code
            );
          }
        }
      }

      const updated = await tx.stockpd.update({
        where: { id: Number(id) },
        data: {
          Flage_pass: true,
          Operator_pass: operator,
          Date_pass: new Date().toISOString().slice(0, 10),
        },
      });

      return updated;
    });

    res.json({ code: 0, message: '审核成功，库存已调整', data: result });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;

    const check = await prisma.stockpd.findUnique({ where: { id: Number(id) } });
    if (!check) {
      return res.status(404).json({ code: 404, message: '盘点单不存在', data: null });
    }

    if (check.Flage_pass) {
      return res.status(400).json({ code: 400, message: '已审核的盘点单不能删除', data: null });
    }

    await prisma.stockpdcontent.deleteMany({ where: { Stockpd_N: Number(id) } });

    await prisma.stockpd.update({
      where: { id: Number(id) },
      data: { ZfFlage: true },
    });

    res.json({ code: 0, message: '删除成功', data: null });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/items', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const items = await prisma.stockpdcontent.findMany({
      where: { Stockpd_N: Number(id) },
      orderBy: { id: 'asc' },
    });
    res.json({ code: 0, message: 'success', data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/items', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { partCode, name, unit, quantityExpected, quantityActual } = req.body;

    const check = await prisma.stockpd.findUnique({ where: { id: Number(id) } });
    if (!check) {
      return res.status(404).json({ code: 404, message: '盘点单不存在', data: null });
    }

    if (check.Flage_pass) {
      return res.status(400).json({ code: 400, message: '已审核的盘点单不能添加明细', data: null });
    }

    const item = await prisma.stockpdcontent.create({
      data: {
        Stockpd_N: Number(id),
        Part_code: partCode,
        Descript: name,
        Dw: unit,
        Quantity_expected: quantityExpected ? Number(quantityExpected) : null,
        Quantity_actual: quantityActual ? Number(quantityActual) : null,
      },
    });

    res.json({ code: 0, message: 'success', data: item });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/items/:itemId', auth, async (req, res, next) => {
  try {
    const { id, itemId } = req.params;
    const { partCode, name, unit, quantityExpected, quantityActual } = req.body;

    const check = await prisma.stockpd.findUnique({ where: { id: Number(id) } });
    if (!check) {
      return res.status(404).json({ code: 404, message: '盘点单不存在', data: null });
    }

    if (check.Flage_pass) {
      return res.status(400).json({ code: 400, message: '已审核的盘点单不能修改明细', data: null });
    }

    const updateData: Record<string, unknown> = {};
    if (partCode !== undefined) {updateData.Part_code = partCode;}
    if (name !== undefined) {updateData.Descript = name;}
    if (unit !== undefined) {updateData.Dw = unit;}
    if (quantityExpected !== undefined) {updateData.Quantity_expected = quantityExpected ? Number(quantityExpected) : null;}
    if (quantityActual !== undefined) {updateData.Quantity_actual = quantityActual ? Number(quantityActual) : null;}

    const item = await prisma.stockpdcontent.update({
      where: { id: Number(itemId) },
      data: updateData,
    });

    res.json({ code: 0, message: 'success', data: item });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id/items/:itemId', auth, async (req, res, next) => {
  try {
    const { id, itemId } = req.params;

    const check = await prisma.stockpd.findUnique({ where: { id: Number(id) } });
    if (!check) {
      return res.status(404).json({ code: 404, message: '盘点单不存在', data: null });
    }

    if (check.Flage_pass) {
      return res.status(400).json({ code: 400, message: '已审核的盘点单不能删除明细', data: null });
    }

    await prisma.stockpdcontent.delete({
      where: { id: Number(itemId) },
    });

    res.json({ code: 0, message: 'success', data: null });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/import-parts', auth, async (req, res, next) => {
  try {
    const { id } = req.params;

    const check = await prisma.stockpd.findUnique({ where: { id: Number(id) } });
    if (!check) {
      return res.status(404).json({ code: 404, message: '盘点单不存在', data: null });
    }

    if (check.Flage_pass) {
      return res.status(400).json({ code: 400, message: '已审核的盘点单不能导入配件', data: null });
    }

    const parts = await prisma.partinf.findMany({
      where: { Part_code: { not: null } },
      select: { Part_code: true, Descript: true, Dw: true, Quantity: true },
    });

    const existingItems = await prisma.stockpdcontent.findMany({
      where: { Stockpd_N: Number(id) },
      select: { Part_code: true },
    });
    const existingCodes = new Set(existingItems.map((i: any) => i.Part_code));

    const newParts = parts.filter((p: any) => !existingCodes.has(p.Part_code));

    for (const part of newParts) {
      await prisma.stockpdcontent.create({
        data: {
          Stockpd_N: Number(id),
          Part_code: part.Part_code,
          Descript: part.Descript,
          Dw: part.Dw,
          Quantity_expected: part.Quantity ? Number(part.Quantity) : null,
          Quantity_actual: null,
        },
      });
    }

    res.json({ code: 0, message: `成功导入 ${newParts.length} 个配件到盘点明细`, data: null });
  } catch (error) {
    next(error);
  }
});

router.get('/storages/list', auth, async (req, res, next) => {
  try {
    const storages = await prisma.storage_inf.findMany({
      where: { Flage_default: true },
      orderBy: { id: 'asc' },
    });
    res.json({ code: 0, message: 'success', data: storages });
  } catch (error) {
    next(error);
  }
});

export default router;
