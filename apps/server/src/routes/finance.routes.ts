import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/payable', auth, async (req, res, next) => {
  try {
    const { startDate, endDate, page = '1', pageSize = '20' } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);
    const maxPageSize = Math.min(Number(pageSize), 100);

    const suppliers = await prisma.supplier.findMany({
      where: { Flage_pass: true },
      select: {
        id: true,
        Supplier: true,
        Code: true,
        Man: true,
        Tel: true,
        Pre_s_money: true,
        Pre_f_money: true,
      },
      orderBy: { id: 'asc' },
    });

    const results = [];
    for (const supplier of suppliers) {
      let whereClause = 'WHERE bs.Supplier_N = ? AND bs.Flage_pass = 1 AND (bs.ZfFlage IS NULL OR bs.ZfFlage = 0)';
      const params: any[] = [supplier.id];
      
      if (startDate) {
        whereClause += ' AND bs.SendDate >= ?';
        params.push(String(startDate));
      }
      if (endDate) {
        whereClause += ' AND bs.SendDate <= ?';
        params.push(String(endDate));
      }

      const inboundAmounts = await prisma.$queryRawUnsafe<any[]>(
        `SELECT COALESCE(SUM(bsc.Amount), 0) as totalAmount
         FROM buysend bs
         LEFT JOIN buysendcontent bsc ON bs.SendNo = bsc.SendNo
         ${whereClause}`,
        ...params
      );
      
      const totalPayable = Number(inboundAmounts[0]?.totalAmount || 0);

      let payWhere = 'WHERE Supplier_N = ? AND Flage_pass = 1 AND (ZfFlage IS NULL OR ZfFlage = 0)';
      const payParams: any[] = [supplier.id];
      
      if (startDate) {
        payWhere += ' AND PayDate >= ?';
        payParams.push(String(startDate));
      }
      if (endDate) {
        payWhere += ' AND PayDate <= ?';
        payParams.push(String(endDate));
      }

      const paidAmounts = await prisma.$queryRawUnsafe<any[]>(
        `SELECT COALESCE(SUM(Money_pay), 0) as totalPay, COALESCE(SUM(Money_cash), 0) as totalCash
         FROM buypay ${payWhere}`,
        ...payParams
      );

      const totalPaid = Number(paidAmounts[0]?.totalPay || 0) + Number(paidAmounts[0]?.totalCash || 0);
      const unpaid = totalPayable - totalPaid;

      if (totalPayable > 0 || totalPaid > 0 || unpaid !== 0) {
        results.push({
          supplierId: supplier.id,
          supplierName: supplier.Supplier,
          supplierCode: supplier.Code,
          contact: supplier.Man,
          phone: supplier.Tel,
          preSMoney: Number(supplier.Pre_s_money) || 0,
          preFMoney: Number(supplier.Pre_f_money) || 0,
          totalPayable,
          totalPaid,
          unpaid,
        });
      }
    }

    const total = results.length;
    const paginatedResults = results.slice(offset, offset + maxPageSize);

    res.json({
      code: 0,
      message: 'success',
      data: {
        items: paginatedResults,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/payable/:supplierId', auth, async (req, res, next) => {
  try {
    const { supplierId } = req.params;
    const { startDate, endDate } = req.query;

    const supplier = await prisma.supplier.findUnique({
      where: { id: Number(supplierId) },
      select: {
        id: true,
        Supplier: true,
        Code: true,
        Man: true,
        Tel: true,
        Address: true,
        Pre_s_money: true,
        Pre_f_money: true,
      },
    });

    if (!supplier) {
      return res.status(404).json({
        code: 404,
        message: '供应商不存在',
        data: null,
      });
    }

    let whereClause = 'WHERE bs.Supplier_N = ? AND bs.Flage_pass = 1 AND (bs.ZfFlage IS NULL OR bs.ZfFlage = 0)';
    const params: any[] = [Number(supplierId)];
    
    if (startDate) {
      whereClause += ' AND bs.SendDate >= ?';
      params.push(String(startDate));
    }
    if (endDate) {
      whereClause += ' AND bs.SendDate <= ?';
      params.push(String(endDate));
    }

    const inboundRecords = await prisma.$queryRawUnsafe<any[]>(
      `SELECT bs.id, bs.SendNo, bs.SendDate, bs.Supplier_N,
              COALESCE(SUM(bsc.Amount), 0) as totalAmount
       FROM buysend bs
       LEFT JOIN buysendcontent bsc ON bs.SendNo = bsc.SendNo
       ${whereClause}
       GROUP BY bs.id, bs.SendNo, bs.SendDate, bs.Supplier_N
       ORDER BY bs.SendDate DESC`,
      ...params
    );

    const inboundDetails = inboundRecords.map(r => ({
      sendNo: r.SendNo,
      sendDate: r.SendDate,
      totalAmount: Number(r.totalAmount) || 0,
    }));

    let payWhere = 'WHERE Supplier_N = ? AND Flage_pass = 1 AND (ZfFlage IS NULL OR ZfFlage = 0)';
    const payParams: any[] = [Number(supplierId)];
    
    if (startDate) {
      payWhere += ' AND PayDate >= ?';
      payParams.push(String(startDate));
    }
    if (endDate) {
      payWhere += ' AND PayDate <= ?';
      payParams.push(String(endDate));
    }

    const payRecords = await prisma.$queryRawUnsafe<any[]>(
      `SELECT PayNo, PayDate, Money_pay, Money_cash, Money_kp, Paymethod, Operator, Bz
       FROM buypay ${payWhere}
       ORDER BY PayDate DESC`,
      ...payParams
    );

    const payDetails = payRecords.map(r => ({
      payNo: r.PayNo,
      payDate: r.PayDate,
      moneyPay: Number(r.Money_pay) || 0,
      moneyCash: Number(r.Money_cash) || 0,
      moneyKp: Number(r.Money_kp) || 0,
      payMethod: r.Paymethod,
      operator: r.Operator,
      remark: r.Bz,
    }));

    const totalPayable = inboundDetails.reduce((sum, item) => sum + item.totalAmount, 0);
    const totalPaid = payDetails.reduce((sum, item) => sum + item.moneyPay + item.moneyCash, 0);

    res.json({
      code: 0,
      message: 'success',
      data: {
        supplier: {
          id: supplier.id,
          name: supplier.Supplier,
          code: supplier.Code,
          contact: supplier.Man,
          phone: supplier.Tel,
          address: supplier.Address,
          preSMoney: Number(supplier.Pre_s_money) || 0,
          preFMoney: Number(supplier.Pre_f_money) || 0,
        },
        summary: {
          totalPayable,
          totalPaid,
          unpaid: totalPayable - totalPaid,
        },
        inboundRecords: inboundDetails,
        paymentRecords: payDetails,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/payment-records', auth, async (req, res, next) => {
  try {
    const { supplierId, startDate, endDate, page = '1', pageSize = '20' } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);
    const maxPageSize = Math.min(Number(pageSize), 100);

    let whereClause = 'WHERE Flage_pass = 1 AND (ZfFlage IS NULL OR ZfFlage = 0)';
    const params: any[] = [];

    if (supplierId) {
      whereClause += ' AND Supplier_N = ?';
      params.push(Number(supplierId));
    }
    if (startDate) {
      whereClause += ' AND PayDate >= ?';
      params.push(String(startDate));
    }
    if (endDate) {
      whereClause += ' AND PayDate <= ?';
      params.push(String(endDate));
    }

    const countResult = await prisma.$queryRawUnsafe<any[]>(
      `SELECT COUNT(*) as total FROM buypay ${whereClause}`,
      ...params
    );
    const total = Number(countResult[0]?.total || 0);

    const items = await prisma.$queryRawUnsafe<any[]>(
      `SELECT bp.*, s.Supplier, s.Code as supplierCode
       FROM buypay bp
       LEFT JOIN supplier s ON bp.Supplier_N = s.id
       ${whereClause}
       ORDER BY bp.PayDate DESC
       LIMIT ? OFFSET ?`,
      ...params,
      maxPageSize,
      offset
    );

    const results = items.map(item => ({
      id: item.id,
      payNo: item.PayNo,
      payDate: item.PayDate,
      supplierId: item.Supplier_N,
      supplierName: item.Supplier || '-',
      supplierCode: item.supplierCode || '-',
      moneyKp: Number(item.Money_kp) || 0,
      moneyPay: Number(item.Money_pay) || 0,
      moneyCash: Number(item.Money_cash) || 0,
      payMethod: item.Paymethod,
      operator: item.Operator,
      bz: item.Bz,
    }));

    res.json({
      code: 0,
      message: 'success',
      data: {
        items: results,
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;