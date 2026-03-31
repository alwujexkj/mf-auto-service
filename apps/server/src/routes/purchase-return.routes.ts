import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const { keyword, startDate, endDate, supplierId, page = '1', pageSize = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);
    const maxPageSize = Math.min(Number(pageSize), 100);

    const where: Record<string, unknown> = { ZfFlage: false };

    if (keyword) {
      where.OR = [
        { ReturnNo: { contains: String(keyword) } },
      ];
    }

    if (startDate || endDate) {
      const dateFilter: Record<string, string> = {};
      if (startDate) {dateFilter.gte = String(startDate);}
      if (endDate) {dateFilter.lte = String(endDate);}
      where.ReturnDate = dateFilter;
    }

    if (supplierId) {
      where.Supplier_N = Number(supplierId);
    }

    const [items, total] = await Promise.all([
      prisma.buyreturn.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.buyreturn.count({ where }),
    ]);

    const supplierIds = items.filter((i: any) => i.Supplier_N).map((i: any) => i.Supplier_N);
    let suppliers: any[] = [];
    if (supplierIds.length > 0) {
      suppliers = await prisma.supplier.findMany({
        where: { id: { in: supplierIds } },
        select: { id: true, Supplier: true },
      });
    }

    const supplierMap = new Map(suppliers.map((s: any) => [s.id, s.Supplier]));
    const itemsWithSupplier = items.map((item: any) => ({
      ...item,
      supplier: item.Supplier_N ? { id: item.Supplier_N, Supplier: supplierMap.get(item.Supplier_N) || '' } : null,
    }));

    res.json({
      code: 0,
      message: 'success',
      data: {
        items: itemsWithSupplier,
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
    const returnRecord = await prisma.buyreturn.findUnique({
      where: { id: Number(id) },
    });

    if (!returnRecord) {
      return res.status(404).json({
        code: 404,
        message: '退货单不存在',
        data: null,
      });
    }

    let supplier = null;
    if (returnRecord.Supplier_N) {
      supplier = await prisma.supplier.findUnique({
        where: { id: returnRecord.Supplier_N },
      });
    }

    res.json({
      code: 0,
      message: 'success',
      data: { ...returnRecord, supplier },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { body } = req;
    
    const maxItem = await prisma.buyreturn.findFirst({
      orderBy: { id: 'desc' },
      select: { ReturnNo: true },
    });
    
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    let nextNo = 1;
    if (maxItem?.ReturnNo) {
      const lastNo = parseInt(maxItem.ReturnNo.slice(-4), 10);
      if (!isNaN(lastNo)) {
        nextNo = lastNo + 1;
      }
    }
    const ReturnNo = `TH${dateStr}${String(nextNo).padStart(4, '0')}`;

    const returnRecord = await prisma.buyreturn.create({
      data: {
        ReturnNo,
        ReturnDate: body.returnDate || new Date().toISOString().slice(0, 10),
        Supplier_N: body.supplierId ? Number(body.supplierId) : null,
        Salor: body.salor || null,
        Operator: body.operator || null,
        Bz: body.remark || null,
        ZfFlage: false,
        Flage_pass: false,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: returnRecord,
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
    if (body.returnDate !== undefined) {updateData.ReturnDate = body.returnDate;}
    if (body.supplierId !== undefined) {updateData.Supplier_N = body.supplierId ? Number(body.supplierId) : null;}
    if (body.salor !== undefined) {updateData.Salor = body.salor;}
    if (body.operator !== undefined) {updateData.Operator = body.operator;}
    if (body.remark !== undefined) {updateData.Bz = body.remark;}

    const returnRecord = await prisma.buyreturn.update({
      where: { id: Number(id) },
      data: updateData,
    });
    
    res.json({
      code: 0,
      message: 'success',
      data: returnRecord,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/pass', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { operator } = req.body;
    
    const returnRecord = await prisma.buyreturn.findUnique({
      where: { id: Number(id) },
    });
    
    if (!returnRecord) {
      return res.status(404).json({
        code: 404,
        message: '退货单不存在',
        data: null,
      });
    }

    if (returnRecord.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '该退货单已审核',
        data: null,
      });
    }

    const items = await prisma.$queryRaw`
      SELECT * FROM buyreturncontent WHERE ReturnNo = ${returnRecord.ReturnNo}
    ` as any[];

    if (!items || items.length === 0) {
      return res.status(400).json({
        code: 400,
        message: '退货单没有明细',
        data: null,
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      for (const item of items) {
        if (item.Part_code && item.Quantity) {
          const part = await tx.partinf.findFirst({
            where: { Part_code: item.Part_code },
          });
          if (part) {
            const currentQty = Number(part.Quantity) || 0;
            const returnQty = Number(item.Quantity) || 0;
            if (currentQty < returnQty) {
              throw new Error(`配件 ${part.Descript || item.Part_code} 库存不足，当前库存: ${currentQty}, 退货数量: ${returnQty}`);
            }
            await tx.partinf.update({
              where: { id: part.id },
              data: { Quantity: currentQty - returnQty },
            });
          }
        }
      }

      const updated = await tx.buyreturn.update({
        where: { id: Number(id) },
        data: {
          Flage_pass: true,
          Operator_pass: operator || null,
          Date_pass: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
      });

      return updated;
    });
    
    res.json({
      code: 0,
      message: '审核成功，库存已扣减',
      data: result,
    });
  } catch (error: any) {
    if (error.message.includes('库存不足')) {
      return res.status(400).json({
        code: 400,
        message: error.message,
        data: null,
      });
    }
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const returnRecord = await prisma.buyreturn.findUnique({
      where: { id: Number(id) },
    });
    
    if (!returnRecord) {
      return res.status(404).json({
        code: 404,
        message: '退货单不存在',
        data: null,
      });
    }

    if (returnRecord.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的退货单不能删除',
        data: null,
      });
    }

    await prisma.buyreturn.update({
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

router.get('/:id/items', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const returnRecord = await prisma.buyreturn.findUnique({
      where: { id: Number(id) },
    });
    
    if (!returnRecord) {
      return res.status(404).json({
        code: 404,
        message: '退货单不存在',
        data: null,
      });
    }

    const items = await prisma.$queryRaw`
      SELECT * FROM buyreturncontent WHERE ReturnNo = ${returnRecord.ReturnNo}
    ` as any[];
    
    res.json({
      code: 0,
      message: 'success',
      data: items,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/items', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { body } = req;
    
    const returnRecord = await prisma.buyreturn.findUnique({
      where: { id: Number(id) },
    });
    
    if (!returnRecord) {
      return res.status(404).json({
        code: 404,
        message: '退货单不存在',
        data: null,
      });
    }

    if (returnRecord.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的退货单不能添加明细',
        data: null,
      });
    }

    await prisma.$executeRaw`
      INSERT INTO buyreturncontent (ReturnNo, Part_code, Descript, Dw, Quantity, Price, Amount)
      VALUES (${returnRecord.ReturnNo}, ${body.partCode || ''}, ${body.name || ''}, ${body.unit || ''}, ${body.quantity || 0}, ${body.price || 0}, ${body.amount || 0})
    `;
    
    res.json({
      code: 0,
      message: 'success',
      data: null,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id/items/:itemId', auth, async (req, res, next) => {
  try {
    const { id, itemId } = req.params;
    
    const returnRecord = await prisma.buyreturn.findUnique({
      where: { id: Number(id) },
    });
    
    if (!returnRecord) {
      return res.status(404).json({
        code: 404,
        message: '退货单不存在',
        data: null,
      });
    }

    if (returnRecord.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的退货单不能删除明细',
        data: null,
      });
    }

    await prisma.$executeRaw`
      DELETE FROM buyreturncontent WHERE id = ${Number(itemId)}
    `;
    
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