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
        { PayNo: { contains: String(keyword) } },
        { No_pay: { contains: String(keyword) } },
      ];
    }

    if (supplierId) {
      where.Supplier_N = Number(supplierId);
    }

    if (startDate || endDate) {
      const dateFilter: Record<string, string> = {};
      if (startDate) {dateFilter.gte = String(startDate);}
      if (endDate) {dateFilter.lte = String(endDate);}
      where.PayDate = dateFilter;
    }

    const [items, total] = await Promise.all([
      prisma.buypay.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.buypay.count({ where }),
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
    const payment = await prisma.buypay.findUnique({
      where: { id: Number(id) },
    });

    if (!payment) {
      return res.status(404).json({
        code: 404,
        message: '付款记录不存在',
        data: null,
      });
    }

    let supplierName = null;
    if (payment.Supplier_N) {
      const supplier = await prisma.supplier.findUnique({
        where: { id: payment.Supplier_N },
        select: { id: true, Supplier: true },
      });
      supplierName = supplier?.Supplier || null;
    }

    res.json({
      code: 0,
      message: 'success',
      data: {
        ...payment,
        supplierName,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { body } = req;

    const maxItem = await prisma.buypay.findFirst({
      orderBy: { id: 'desc' },
      select: { PayNo: true },
    });

    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    let nextNo = 1;
    if (maxItem?.PayNo) {
      const lastNo = parseInt(maxItem.PayNo.slice(-4), 10);
      if (!isNaN(lastNo)) {
        nextNo = lastNo + 1;
      }
    }
    const PayNo = `FK${dateStr}${String(nextNo).padStart(4, '0')}`;

    const payment = await prisma.buypay.create({
      data: {
        PayNo,
        PayDate: body.payDate ? String(body.payDate) : today.toISOString().slice(0, 10),
        Supplier_N: body.supplierId ? Number(body.supplierId) : null,
        Company_base_N: body.companyBaseId ? Number(body.companyBaseId) : null,
        Money_kp: body.moneyKp ? Number(body.moneyKp) : null,
        Date_kp: body.dateKp ? String(body.dateKp) : null,
        Invoicetype: body.invoiceType || null,
        Money_pay: body.moneyPay ? Number(body.moneyPay) : null,
        Money_cash: body.moneyCash ? Number(body.moneyCash) : null,
        Paymethod: body.payMethod || null,
        No_pay: body.noPay || null,
        Operator: body.operator || null,
        Date_opr: today.toISOString().slice(0, 10),
        Bz: body.remark || null,
        ZfFlage: false,
        Flage_pass: false,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: payment,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { body } = req;

    const payment = await prisma.buypay.findUnique({
      where: { id: Number(id) },
    });

    if (!payment) {
      return res.status(404).json({
        code: 404,
        message: '付款记录不存在',
        data: null,
      });
    }

    if (payment.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的付款记录不能修改',
        data: null,
      });
    }

    const updateData: Record<string, unknown> = {};
    if (body.payDate !== undefined) {updateData.PayDate = body.payDate ? String(body.payDate) : null;}
    if (body.supplierId !== undefined) {updateData.Supplier_N = body.supplierId ? Number(body.supplierId) : null;}
    if (body.companyBaseId !== undefined) {updateData.Company_base_N = body.companyBaseId ? Number(body.companyBaseId) : null;}
    if (body.moneyKp !== undefined) {updateData.Money_kp = body.moneyKp ? Number(body.moneyKp) : null;}
    if (body.dateKp !== undefined) {updateData.Date_kp = body.dateKp ? String(body.dateKp) : null;}
    if (body.invoiceType !== undefined) {updateData.Invoicetype = body.invoiceType || null;}
    if (body.moneyPay !== undefined) {updateData.Money_pay = body.moneyPay ? Number(body.moneyPay) : null;}
    if (body.moneyCash !== undefined) {updateData.Money_cash = body.moneyCash ? Number(body.moneyCash) : null;}
    if (body.payMethod !== undefined) {updateData.Paymethod = body.payMethod || null;}
    if (body.noPay !== undefined) {updateData.No_pay = body.noPay || null;}
    if (body.remark !== undefined) {updateData.Bz = body.remark || null;}

    const updated = await prisma.buypay.update({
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

    const payment = await prisma.buypay.findUnique({
      where: { id: Number(id) },
    });

    if (!payment) {
      return res.status(404).json({
        code: 404,
        message: '付款记录不存在',
        data: null,
      });
    }

    if (payment.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '该付款记录已审核',
        data: null,
      });
    }

    if (!payment.Supplier_N) {
      return res.status(400).json({
        code: 400,
        message: '付款记录没有供应商信息',
        data: null,
      });
    }

    const paymentAmount = Number(payment.Money_pay || 0) + Number(payment.Money_cash || 0);

    if (paymentAmount <= 0) {
      return res.status(400).json({
        code: 400,
        message: '付款金额必须大于0',
        data: null,
      });
    }

    const inboundAmounts = await prisma.$queryRaw<any[]>`
      SELECT COALESCE(SUM(bsc.Amount), 0) as totalAmount
      FROM buysend bs
      LEFT JOIN buysendcontent bsc ON bs.SendNo = bsc.SendNo
      WHERE bs.Supplier_N = ${payment.Supplier_N} AND bs.Flage_pass = 1 AND (bs.ZfFlage IS NULL OR bs.ZfFlage = 0)
    `;
    const totalPayable = Number(inboundAmounts[0]?.totalAmount || 0);

    const paidAmounts = await prisma.$queryRaw<any[]>`
      SELECT COALESCE(SUM(Money_pay), 0) as totalPay, COALESCE(SUM(Money_cash), 0) as totalCash
      FROM buypay
      WHERE Supplier_N = ${payment.Supplier_N} AND Flage_pass = 1 AND (ZfFlage IS NULL OR ZfFlage = 0) AND id != ${Number(id)}
    `;
    const totalPaid = Number(paidAmounts[0]?.totalPay || 0) + Number(paidAmounts[0]?.totalCash || 0);

    const unpaid = totalPayable - totalPaid;
    if (paymentAmount > unpaid) {
      return res.status(400).json({
        code: 400,
        message: `付款金额超过应付余额，总应付: ${totalPayable}，已付: ${totalPaid}，余额: ${unpaid}，本次付款: ${paymentAmount}`,
        data: null,
      });
    }

    const updated = await prisma.buypay.update({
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

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;

    const payment = await prisma.buypay.findUnique({
      where: { id: Number(id) },
    });

    if (!payment) {
      return res.status(404).json({
        code: 404,
        message: '付款记录不存在',
        data: null,
      });
    }

    if (payment.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的付款记录不能删除',
        data: null,
      });
    }

    await prisma.buypay.update({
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