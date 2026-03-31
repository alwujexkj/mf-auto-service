import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const { keyword, supplierId, startDate, endDate, page = '1', pageSize = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);
    const maxPageSize = Math.min(Number(pageSize), 100);

    const where: Record<string, unknown> = { ZfFlage: false };

    if (keyword) {
      where.OR = [
        { OrderNo: { contains: String(keyword) } },
      ];
    }

    if (supplierId) {
      where.Supplier_N = Number(supplierId);
    }

    if (startDate || endDate) {
      const dateFilter: Record<string, string> = {};
      if (startDate) {dateFilter.gte = String(startDate);}
      if (endDate) {dateFilter.lte = String(endDate);}
      where.OrderDate = dateFilter;
    }

    const [items, total] = await Promise.all([
      prisma.buyorder.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.buyorder.count({ where }),
    ]);

    const supplierIds = [...new Set(items.filter((i: any) => i.Supplier_N).map((i: any) => i.Supplier_N))];
    const suppliers = supplierIds.length > 0
      ? await prisma.supplier.findMany({ where: { id: { in: supplierIds } }, select: { id: true, Supplier: true } })
      : [];
    const supplierMap = new Map(suppliers.map((s: any) => [s.id, s.Supplier]));

    const itemsWithDetails = items.map((item: any) => ({
      ...item,
      supplierName: item.Supplier_N ? supplierMap.get(item.Supplier_N) || null : null,
    }));

    res.json({
      code: 0,
      message: 'success',
      data: {
        items: itemsWithDetails,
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
    const order = await prisma.buyorder.findUnique({
      where: { id: Number(id) },
    });

    if (!order) {
      return res.status(404).json({
        code: 404,
        message: '采购订单不存在',
        data: null,
      });
    }

    let supplier = null;
    if (order.Supplier_N) {
      supplier = await prisma.supplier.findUnique({
        where: { id: order.Supplier_N },
        select: { id: true, Supplier: true },
      });
    }

    const contents = await prisma.$queryRaw`
      SELECT * FROM buyordercontent WHERE OrderNo = ${order.OrderNo}
    ` as any[];

    res.json({
      code: 0,
      message: 'success',
      data: { ...order, supplier, contents },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { body } = req;
    
    const maxItem = await prisma.buyorder.findFirst({
      orderBy: { id: 'desc' },
      select: { OrderNo: true },
    });
    
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    let nextNo = 1;
    if (maxItem?.OrderNo) {
      const lastNo = parseInt(maxItem.OrderNo.slice(-4), 10);
      if (!isNaN(lastNo)) {
        nextNo = lastNo + 1;
      }
    }
    const OrderNo = `PO${dateStr}${String(nextNo).padStart(4, '0')}`;

    const order = await prisma.buyorder.create({
      data: {
        OrderNo,
        OrderDate: body.orderDate || today.toISOString().split('T')[0],
        Supplier_N: body.supplierId ? Number(body.supplierId) : null,
        Invoicetype: body.invoiceType || null,
        DeliveryAddr: body.deliveryAddr || null,
        Salor: body.salor || null,
        Operator: body.operator || null,
        Bz: body.remark || null,
        ZfFlage: false,
        Flage_pass: false,
        Flage_finish: false,
      },
    });

    if (body.items && Array.isArray(body.items)) {
      for (const item of body.items) {
        await prisma.$executeRaw`
          INSERT INTO buyordercontent (OrderNo, Cargo_inf_N, Price_buy, Quantity, Price_sell, Bz_content)
          VALUES (${OrderNo}, ${item.cargoInfId || null}, ${item.priceBuy || 0}, ${item.quantity || 0}, ${item.priceSell || 0}, ${item.bzContent || null})
        `;
      }
    }
    
    res.json({
      code: 0,
      message: 'success',
      data: order,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { body } = req;
    
    const order = await prisma.buyorder.findUnique({
      where: { id: Number(id) },
    });
    
    if (!order) {
      return res.status(404).json({
        code: 404,
        message: '采购订单不存在',
        data: null,
      });
    }

    if (order.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的订单不能修改',
        data: null,
      });
    }
    
    const updateData: Record<string, unknown> = {};
    if (body.orderDate !== undefined) {updateData.OrderDate = body.orderDate;}
    if (body.supplierId !== undefined) {updateData.Supplier_N = body.supplierId ? Number(body.supplierId) : null;}
    if (body.invoiceType !== undefined) {updateData.Invoicetype = body.invoiceType;}
    if (body.deliveryAddr !== undefined) {updateData.DeliveryAddr = body.deliveryAddr;}
    if (body.salor !== undefined) {updateData.Salor = body.salor;}
    if (body.operator !== undefined) {updateData.Operator = body.operator;}
    if (body.remark !== undefined) {updateData.Bz = body.remark;}

    const updated = await prisma.buyorder.update({
      where: { id: Number(id) },
      data: updateData,
    });
    
    res.json({
      code: 0,
      message: 'success',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/pass', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { operator } = req.body;
    
    const order = await prisma.buyorder.findUnique({
      where: { id: Number(id) },
    });
    
    if (!order) {
      return res.status(404).json({
        code: 404,
        message: '采购订单不存在',
        data: null,
      });
    }

    if (order.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '该订单已审核',
        data: null,
      });
    }

    const updated = await prisma.buyorder.update({
      where: { id: Number(id) },
      data: {
        Flage_pass: true,
        Operator_pass: operator || null,
        Date_pass: new Date().toISOString().split('T')[0],
      },
    });
    
    res.json({
      code: 0,
      message: '审核成功',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/finish', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { operator } = req.body;
    
    const order = await prisma.buyorder.findUnique({
      where: { id: Number(id) },
    });
    
    if (!order) {
      return res.status(404).json({
        code: 404,
        message: '采购订单不存在',
        data: null,
      });
    }

    if (!order.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '请先审核订单',
        data: null,
      });
    }

    if (order.Flage_finish) {
      return res.status(400).json({
        code: 400,
        message: '该订单已完成',
        data: null,
      });
    }

    const updated = await prisma.buyorder.update({
      where: { id: Number(id) },
      data: {
        Flage_finish: true,
        Operator_finish: operator || null,
        Date_finish: new Date().toISOString().split('T')[0],
      },
    });
    
    res.json({
      code: 0,
      message: '订单已完成',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const order = await prisma.buyorder.findUnique({
      where: { id: Number(id) },
    });
    
    if (!order) {
      return res.status(404).json({
        code: 404,
        message: '采购订单不存在',
        data: null,
      });
    }

    if (order.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的订单不能删除',
        data: null,
      });
    }

    await prisma.buyorder.update({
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
    
    const order = await prisma.buyorder.findUnique({
      where: { id: Number(id) },
    });
    
    if (!order) {
      return res.status(404).json({
        code: 404,
        message: '采购订单不存在',
        data: null,
      });
    }

    const items = await prisma.$queryRaw`
      SELECT * FROM buyordercontent WHERE OrderNo = ${order.OrderNo}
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
    
    const order = await prisma.buyorder.findUnique({
      where: { id: Number(id) },
    });
    
    if (!order) {
      return res.status(404).json({
        code: 404,
        message: '采购订单不存在',
        data: null,
      });
    }

    if (order.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的订单不能添加明细',
        data: null,
      });
    }

    await prisma.$executeRaw`
      INSERT INTO buyordercontent (OrderNo, Cargo_inf_N, Price_buy, Quantity, Price_sell, Bz_content)
      VALUES (${order.OrderNo}, ${body.cargoInfId || null}, ${body.priceBuy || 0}, ${body.quantity || 0}, ${body.priceSell || 0}, ${body.bzContent || null})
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
    
    const order = await prisma.buyorder.findUnique({
      where: { id: Number(id) },
    });
    
    if (!order) {
      return res.status(404).json({
        code: 404,
        message: '采购订单不存在',
        data: null,
      });
    }

    if (order.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的订单不能删除明细',
        data: null,
      });
    }

    await prisma.$executeRaw`
      DELETE FROM buyordercontent WHERE id = ${Number(itemId)}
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