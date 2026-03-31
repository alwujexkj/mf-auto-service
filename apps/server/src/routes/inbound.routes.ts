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
        { SendNo: { contains: String(keyword) } },
      ];
    }

    if (startDate || endDate) {
      const dateFilter: Record<string, string> = {};
      if (startDate) {dateFilter.gte = String(startDate);}
      if (endDate) {dateFilter.lte = String(endDate);}
      where.SendDate = dateFilter;
    }

    if (supplierId) {
      where.Supplier_N = Number(supplierId);
    }

    const [items, total] = await Promise.all([
      prisma.buysend.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.buysend.count({ where }),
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
    const inbound = await prisma.buysend.findUnique({
      where: { id: Number(id) },
    });

    if (!inbound) {
      return res.status(404).json({
        code: 404,
        message: '入库单不存在',
        data: null,
      });
    }

    let supplier = null;
    if (inbound.Supplier_N) {
      supplier = await prisma.supplier.findUnique({
        where: { id: inbound.Supplier_N},
      });
    }

    res.json({
      code: 0,
      message: 'success',
      data: { ...inbound, supplier },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { body } = req;
    
    const maxItem = await prisma.buysend.findFirst({
      orderBy: { id: 'desc' },
      select: { SendNo: true },
    });
    
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    let nextNo = 1;
    if (maxItem?.SendNo) {
      const lastNo = parseInt(maxItem.SendNo.slice(-4), 10);
      if (!isNaN(lastNo)) {
        nextNo = lastNo + 1;
      }
    }
    const SendNo = `RK${dateStr}${String(nextNo).padStart(4, '0')}`;

    const inbound = await prisma.buysend.create({
      data: {
        SendNo,
        SendDate: body.sendDate || new Date().toISOString().slice(0, 10),
        Supplier_N: body.supplierId ? Number(body.supplierId) : null,
        Invoicetype: body.invoiceType || null,
        DeliveryAddr: body.deliveryAddr || null,
        Salor: body.salor || null,
        Operator: body.operator || null,
        Bz: body.remark || null,
        ZfFlage: false,
        Flage_pass: false,
      },
    });

    if (body.items && Array.isArray(body.items)) {
      for (const item of body.items) {
        await prisma.$executeRaw`
          INSERT INTO buysendcontent (SendNo, Part_code, Descript, Dw, Quantity, Price, Amount)
          VALUES (${SendNo}, ${item.partCode || ''}, ${item.name || ''}, ${item.unit || ''}, ${item.quantity || 0}, ${item.price || 0}, ${item.amount || 0})
        `;
      }
    }
    
    res.json({
      code: 0,
      message: 'success',
      data: inbound,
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
    if (body.sendDate !== undefined) {updateData.SendDate = body.sendDate;}
    if (body.supplierId !== undefined) {updateData.Supplier_N = body.supplierId ? Number(body.supplierId) : null;}
    if (body.invoiceType !== undefined) {updateData.Invoicetype = body.invoiceType;}
    if (body.deliveryAddr !== undefined) {updateData.DeliveryAddr = body.deliveryAddr;}
    if (body.salor !== undefined) {updateData.Salor = body.salor;}
    if (body.operator !== undefined) {updateData.Operator = body.operator;}
    if (body.remark !== undefined) {updateData.Bz = body.remark;}

    const inbound = await prisma.buysend.update({
      where: { id: Number(id) },
      data: updateData,
    });
    
    res.json({
      code: 0,
      message: 'success',
      data: inbound,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/pass', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { operator } = req.body;
    
    const inbound = await prisma.buysend.findUnique({
      where: { id: Number(id) },
    });
    
    if (!inbound) {
      return res.status(404).json({
        code: 404,
        message: '入库单不存在',
        data: null,
      });
    }

    if (inbound.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '该入库单已审核',
        data: null,
      });
    }

    const items = await prisma.$queryRaw`
      SELECT * FROM buysendcontent WHERE SendNo = ${inbound.SendNo}
    ` as any[];

    if (!items || items.length === 0) {
      return res.status(400).json({
        code: 400,
        message: '入库单没有明细',
        data: null,
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      for (const item of items) {
        if (item.Part_code) {
          await tx.$executeRaw`
            UPDATE partinf 
            SET Quantity = COALESCE(Quantity, 0) + ${item.Quantity || 0}
            WHERE Part_code = ${item.Part_code}
          `;
        }
      }

      const updated = await tx.buysend.update({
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
      message: '审核成功，库存已增加',
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const inbound = await prisma.buysend.findUnique({
      where: { id: Number(id) },
    });
    
    if (!inbound) {
      return res.status(404).json({
        code: 404,
        message: '入库单不存在',
        data: null,
      });
    }

    if (inbound.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的入库单不能删除',
        data: null,
      });
    }

    await prisma.buysend.update({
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
    
    const inbound = await prisma.buysend.findUnique({
      where: { id: Number(id) },
    });
    
    if (!inbound) {
      return res.status(404).json({
        code: 404,
        message: '入库单不存在',
        data: null,
      });
    }

    const items = await prisma.$queryRaw`
      SELECT * FROM buysendcontent WHERE SendNo = ${inbound.SendNo}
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
    
    const inbound = await prisma.buysend.findUnique({
      where: { id: Number(id) },
    });
    
    if (!inbound) {
      return res.status(404).json({
        code: 404,
        message: '入库单不存在',
        data: null,
      });
    }

    if (inbound.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的入库单不能添加明细',
        data: null,
      });
    }

    await prisma.$executeRaw`
      INSERT INTO buysendcontent (SendNo, Part_code, Descript, Dw, Quantity, Price, Amount)
      VALUES (${inbound.SendNo}, ${body.partCode || ''}, ${body.name || ''}, ${body.unit || ''}, ${body.quantity || 0}, ${body.price || 0}, ${body.amount || 0})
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
    
    const inbound = await prisma.buysend.findUnique({
      where: { id: Number(id) },
    });
    
    if (!inbound) {
      return res.status(404).json({
        code: 404,
        message: '入库单不存在',
        data: null,
      });
    }

    if (inbound.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的入库单不能删除明细',
        data: null,
      });
    }

    await prisma.$executeRaw`
      DELETE FROM buysendcontent WHERE id = ${Number(itemId)}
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