import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/cash', auth, async (req, res, next) => {
  try {
    const { keyword, startDate, endDate, page = '1', pageSize = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);
    const maxPageSize = Math.min(Number(pageSize), 100);

    const where: Record<string, unknown> = {};

    if (keyword) {
      where.OR = [
        { SellNo: { contains: String(keyword) } },
      ];
    }

    if (startDate || endDate) {
      const dateFilter: Record<string, string> = {};
      if (startDate) {dateFilter.gte = String(startDate);}
      if (endDate) {dateFilter.lte = String(endDate);}
      where.SellDate = dateFilter;
    }

    const [items, total] = await Promise.all([
      prisma.sellcash.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.sellcash.count({ where }),
    ]);

    const customerIds = [...new Set(items.filter((i: any) => i.Customer_N).map((i: any) => i.Customer_N))];
    const customers = customerIds.length > 0
      ? await prisma.customer.findMany({ where: { id: { in: customerIds } }, select: { id: true, Customer: true, Man: true, Tel: true } })
      : [];
    const customerMap = new Map(customers.map((c: any) => [c.id, c]));

    const formattedItems = items.map((item: any) => ({
      ...item,
      customerName: item.Customer_N ? customerMap.get(item.Customer_N)?.Customer || '' : '',
      customerContact: item.Customer_N ? customerMap.get(item.Customer_N)?.Man || '' : '',
      customerTel: item.Customer_N ? customerMap.get(item.Customer_N)?.Tel || '' : '',
    }));

    res.json({
      code: 0,
      message: 'success',
      data: {
        items: formattedItems,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/cash/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const sellcash = await prisma.$queryRaw<any[]>(
      Prisma.sql`SELECT s.*, c.Customer as customerName, c.Man as customerContact, c.Tel as customerTel, c.Address as customerAddress
      FROM sellcash s
      LEFT JOIN customer c ON s.Customer_N = c.N
      WHERE s.id = ${Number(id)}`
    );

    if (!sellcash || sellcash.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '销售单不存在',
        data: null,
      });
    }

    const formattedItem = sellcash[0];

    res.json({
      code: 0,
      message: 'success',
      data: formattedItem,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/cash', auth, async (req, res, next) => {
  try {
    const data = req.body;
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    
    const maxItem = await prisma.sellcash.findFirst({
      orderBy: { id: 'desc' },
      select: { SellNo: true },
    });
    let nextNo = 1;
    if (maxItem?.SellNo && maxItem.SellNo.includes(dateStr.slice(0, 8))) {
      const lastNo = parseInt(maxItem.SellNo.slice(-4), 10);
      if (!isNaN(lastNo)) {nextNo = lastNo + 1;}
    }
    const sellNo = `XS${dateStr}${String(nextNo).padStart(4, '0')}`;
    
    const sellcash = await prisma.sellcash.create({
      data: {
        SellNo: sellNo,
        SellDate: data.SellDate || new Date().toISOString().split('T')[0],
        Customer_N: data.Customer_N ? Number(data.Customer_N) : null,
        InvoiceType: data.InvoiceType || null,
        DeliveryAddr: data.DeliveryAddr || null,
        Paymethod: data.Paymethod || null,
        Money_fina: data.Money_fina ? Number(data.Money_fina) : null,
        Operator: data.Operator || null,
        Bz: data.Bz || null,
        ZfFlage: false,
        Flage_pass: false,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: sellcash,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/cash/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const sellcash = await prisma.sellcash.update({
      where: { id: Number(id) },
      data: {
        SellDate: data.SellDate,
        Customer_N: data.Customer_N ? Number(data.Customer_N) : null,
        InvoiceType: data.InvoiceType,
        DeliveryAddr: data.DeliveryAddr,
        Paymethod: data.Paymethod,
        Money_fina: data.Money_fina ? Number(data.Money_fina) : null,
        Operator: data.Operator,
        Bz: data.Bz,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: sellcash,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/cash/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.sellcash.delete({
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

router.put('/cash/:id/pass', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { operator } = req.body;

    const sellcash = await prisma.sellcash.findUnique({
      where: { id: Number(id) },
    });

    if (!sellcash) {
      return res.status(404).json({
        code: 404,
        message: '销售单不存在',
        data: null,
      });
    }

    if (sellcash.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '该销售单已审核',
        data: null,
      });
    }

    const items = await prisma.$queryRaw`
      SELECT * FROM sellcashcontent WHERE SellNo = ${sellcash.SellNo}
    ` as any[];

    if (!items || items.length === 0) {
      return res.status(400).json({
        code: 400,
        message: '销售单没有明细',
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

      const updated = await tx.sellcash.update({
        where: { id: Number(id) },
        data: {
          Flage_pass: true,
          Operator_pass: operator || null,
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

export default router;