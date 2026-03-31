import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, async (req, res, next) => {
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
        { OrderNo: { contains: String(keyword) } },
        { Man_send: { contains: String(keyword) } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.carrepairorder.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.carrepairorder.count({ where }),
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
    const order = await prisma.carrepairorder.findUnique({
      where: { id: Number(id) },
    });

    if (!order) {
      return res.status(404).json({
        code: 404,
        message: '工单不存在',
        data: null,
      });
    }

    const car = order.Car_inf_N 
      ? await prisma.car_inf.findUnique({ where: { id: order.Car_inf_N } })
      : null;

    res.json({
      code: 0,
      message: 'success',
      data: {
        ...order,
        carInfo: car,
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
    
    const maxItem = await prisma.carrepairorder.findFirst({
      orderBy: { id: 'desc' },
      select: { OrderNo: true },
    });
    let nextNo = 1;
    if (maxItem?.OrderNo && maxItem.OrderNo.includes(dateStr.slice(0, 8))) {
      const lastNo = parseInt(maxItem.OrderNo.slice(-4), 10);
      if (!isNaN(lastNo)) {nextNo = lastNo + 1;}
    }
    const orderNo = `${dateStr}${String(nextNo).padStart(4, '0')}`;

    const order = await prisma.carrepairorder.create({
      data: {
        OrderNo: orderNo,
        OrderDate: date.toISOString().split('T')[0],
        Car_inf_N: body.carInfId || null,
        Man_send: body.manSend || '',
        Tel_send: body.telSend || '',
        Quantity_oil: body.quantityOil || null,
        Quantity_run: body.quantityRun || null,
        Carrepair_type: body.repairType || '',
        Date_in: date.toISOString().split('T')[0],
        Time_in: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
        Bz_repair: body.bzRepair || '',
        Salor: body.salor || '',
        Operator: body.operator || '',
        ZfFlage: false,
        Flage_pass: false,
        Flage_finish: false,
      },
    });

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
    
    const order = await prisma.carrepairorder.findUnique({
      where: { id: Number(id) },
    });
    
    if (!order) {
      return res.status(404).json({
        code: 404,
        message: '工单不存在',
        data: null,
      });
    }

    if (order.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的工单不能修改',
        data: null,
      });
    }

    const updateData: Record<string, unknown> = {};
    if (body.manSend !== undefined) {updateData.Man_send = body.manSend;}
    if (body.telSend !== undefined) {updateData.Tel_send = body.telSend;}
    if (body.bzRepair !== undefined) {updateData.Bz_repair = body.bzRepair;}
    if (body.salor !== undefined) {updateData.Salor = body.salor;}
    if (body.repairType !== undefined) {updateData.Carrepair_type = body.repairType;}

    const updated = await prisma.carrepairorder.update({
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

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.carrepairorder.update({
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

router.put('/:id/pass', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await prisma.carrepairorder.update({
      where: { id: Number(id) },
      data: {
        Flage_pass: true,
        Operator_pass: req.body?.operator || req.user?.name || req.user?.username || '管理员',
        Date_pass: new Date().toISOString().split('T')[0],
      },
    });
    res.json({
      code: 0,
      message: 'success',
      data: order,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/finish', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const now = new Date();
    const order = await prisma.carrepairorder.update({
      where: { id: Number(id) },
      data: {
        Flage_finish: true,
        Operator_finish: req.body?.operator || req.user?.name || req.user?.username || '管理员',
        Date_finish: now.toISOString().split('T')[0],
        Time_finish: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      },
    });
    res.json({
      code: 0,
      message: 'success',
      data: order,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/items', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await prisma.carrepairorder.findUnique({
      where: { id: Number(id) },
    });
    
    if (!order) {
      return res.status(404).json({
        code: 404,
        message: '工单不存在',
        data: null,
      });
    }

    const items = await prisma.carrepairordercontent.findMany({
      where: { OrderNo: order.OrderNo || '' },
    });
    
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
    
    const order = await prisma.carrepairorder.findUnique({
      where: { id: Number(id) },
    });
    
    if (!order) {
      return res.status(404).json({
        code: 404,
        message: '工单不存在',
        data: null,
      });
    }

    const item = await prisma.carrepairordercontent.create({
      data: {
        OrderNo: order.OrderNo || '',
        ItemNo: body.itemNo || 1,
        Carrepair_xm_N: body.projectId || null,
        Descript: body.descript || '',
        Price: body.price || null,
        Quantity: body.quantity || null,
        Amount: body.amount || null,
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
    await prisma.carrepairordercontent.delete({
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