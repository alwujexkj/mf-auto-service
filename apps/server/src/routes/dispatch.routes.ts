import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const { keyword, status, page = '1', pageSize = '20' } = req.query;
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
        { FactNo: { contains: String(keyword) } },
        { OrderNo: { contains: String(keyword) } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.carrepairfact.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.carrepairfact.count({ where }),
    ]);

    const orderNos = items.map(item => item.OrderNo).filter(Boolean) as string[];
    const orders = orderNos.length > 0 
      ? await prisma.carrepairorder.findMany({
          where: { OrderNo: { in: orderNos } },
        })
      : [];

    const orderMap = new Map(orders.map(o => [o.OrderNo, o]));

    const enrichedItems = items.map(item => {
      const order = orderMap.get(item.OrderNo || '') as any;
      return {
        ...item,
        orderInfo: order || null,
      };
    });

    let filteredItems = enrichedItems;
    if (status === 'pending') {
      filteredItems = enrichedItems.filter(item => !item.Flage_pass);
    } else if (status === 'in_progress') {
      filteredItems = enrichedItems.filter(item => item.Flage_pass && !item.Date_fact_z);
    } else if (status === 'completed') {
      filteredItems = enrichedItems.filter(item => item.Date_fact_z);
    }

    res.json({
      code: 0,
      message: 'success',
      data: {
        items: filteredItems,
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
    const dispatch = await prisma.carrepairfact.findUnique({
      where: { id: Number(id) },
    });

    if (!dispatch) {
      return res.status(404).json({
        code: 404,
        message: '派工单不存在',
        data: null,
      });
    }

    let order = null;
    if (dispatch.OrderNo) {
      order = await prisma.carrepairorder.findFirst({
        where: { OrderNo: dispatch.OrderNo },
      });
    }

    res.json({
      code: 0,
      message: 'success',
      data: {
        ...dispatch,
        orderInfo: order,
      },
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
    
    const maxItem = await prisma.carrepairfact.findFirst({
      orderBy: { id: 'desc' },
      select: { FactNo: true },
    });
    let nextNo = 1;
    if (maxItem?.FactNo && maxItem.FactNo.includes(dateStr.slice(0, 8))) {
      const lastNo = parseInt(maxItem.FactNo.slice(-4), 10);
      if (!isNaN(lastNo)) {nextNo = lastNo + 1;}
    }
    const factNo = `PG${dateStr}${String(nextNo).padStart(4, '0')}`;

    const dispatch = await prisma.carrepairfact.create({
      data: {
        FactNo: factNo,
        FactDate: date.toISOString().split('T')[0],
        OrderNo: body.orderNo || null,
        Date_fact_s: body.dateFactS || null,
        Time_fact_s: body.timeFactS || null,
        Date_fact_z: body.dateFactZ || null,
        Time_fact_z: body.timeFactZ || null,
        Operator: body.operator || '',
        Bz: body.bz || '',
        ZfFlage: false,
        Flage_pass: false,
      },
    });

    if (body.orderNo && body.updateOrderStatus) {
      await prisma.carrepairorder.updateMany({
        where: { OrderNo: body.orderNo },
        data: {
          Flage_pass: true,
          Operator_pass: body.operator || req.user?.name || req.user?.username || '管理员',
          Date_pass: date.toISOString().split('T')[0],
        },
      });
    }

    res.json({
      code: 0,
      message: 'success',
      data: dispatch,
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
    if (body.orderNo !== undefined) {updateData.OrderNo = body.orderNo;}
    if (body.dateFactS !== undefined) {updateData.Date_fact_s = body.dateFactS;}
    if (body.timeFactS !== undefined) {updateData.Time_fact_s = body.timeFactS;}
    if (body.dateFactZ !== undefined) {updateData.Date_fact_z = body.dateFactZ;}
    if (body.timeFactZ !== undefined) {updateData.Time_fact_z = body.timeFactZ;}
    if (body.operator !== undefined) {updateData.Operator = body.operator;}
    if (body.bz !== undefined) {updateData.Bz = body.bz;}
    if (body.flagePass !== undefined) {
      updateData.Flage_pass = body.flagePass;
      if (body.flagePass) {
        updateData.Operator_pass = body.operatorPass || req.user?.name || req.user?.username || '管理员';
        updateData.Date_pass = new Date().toISOString().split('T')[0];
      }
    }

    const dispatch = await prisma.carrepairfact.update({
      where: { id: Number(id) },
      data: updateData,
    });

    res.json({
      code: 0,
      message: 'success',
      data: dispatch,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/complete', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const now = new Date();

    const dispatch = await prisma.carrepairfact.findUnique({
      where: { id: Number(id) },
    });

    if (!dispatch) {
      return res.status(404).json({
        code: 404,
        message: '派工单不存在',
        data: null,
      });
    }

    if (!dispatch.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '派工单未审核，不能完工',
        data: null,
      });
    }

    if (dispatch.Date_fact_z) {
      return res.status(400).json({
        code: 400,
        message: '派工单已完工，不能重复操作',
        data: null,
      });
    }

    if (!dispatch.OrderNo) {
      return res.status(400).json({
        code: 400,
        message: '派工单未关联维修单，不能完工',
        data: null,
      });
    }

    const order = await prisma.carrepairorder.findFirst({
      where: { OrderNo: dispatch.OrderNo },
    });

    if (!order) {
      return res.status(400).json({
        code: 400,
        message: '关联的维修单不存在',
        data: null,
      });
    }

    if (order.Flage_finish) {
      return res.status(400).json({
        code: 400,
        message: '关联的维修单已完工',
        data: null,
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.carrepairfact.update({
        where: { id: Number(id) },
        data: {
          Date_fact_z: now.toISOString().split('T')[0],
          Time_fact_z: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
        },
      });

      await tx.carrepairorder.updateMany({
        where: { OrderNo: dispatch.OrderNo },
        data: {
          Flage_finish: true,
          Operator_finish: req.body?.operator || req.user?.name || req.user?.username || '管理员',
          Date_finish: now.toISOString().split('T')[0],
          Time_finish: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
        },
      });

      return updated;
    });

    res.json({
      code: 0,
      message: '完工成功',
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.carrepairfact.update({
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

router.get('/order/:orderNo', auth, async (req, res, next) => {
  try {
    const { orderNo } = req.params;
    const dispatches = await prisma.carrepairfact.findMany({
      where: {
        OrderNo: orderNo,
        OR: [
          { ZfFlage: false },
          { ZfFlage: null },
        ],
      },
      orderBy: { id: 'desc' },
    });

    res.json({
      code: 0,
      message: 'success',
      data: dispatches,
    });
  } catch (error) {
    next(error);
  }
});

export default router;