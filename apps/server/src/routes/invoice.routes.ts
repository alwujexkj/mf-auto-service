import { Router } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { keyword, type, startDate, endDate, page = '1', pageSize = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);

    const where: Record<string, unknown> = { ZfFlage: false };

    if (keyword) {
      where.KpNo = { contains: String(keyword) };
    }

    if (startDate || endDate) {
      const dateFilter: Record<string, string> = {};
      if (startDate) {dateFilter.gte = String(startDate);}
      if (endDate) {dateFilter.lte = String(endDate);}
      where.KpDate = dateFilter;
    }

    const invoiceType = String(type);
    const isBuy = invoiceType === 'buy';
    const isSell = invoiceType === 'sell';

    let buyInvoices: any[] = [];
    let sellInvoices: any[] = [];

    if (!type || isBuy) {
      buyInvoices = await prisma.buykp.findMany({
        where: isBuy ? where : { ZfFlage: false },
        skip: isBuy || !type ? skip : undefined,
        take: isBuy || !type ? Number(pageSize) : undefined,
        orderBy: { id: 'desc' },
      });
      for (const inv of buyInvoices) {
        if (inv.Supplier_N) {
          const supplier = await prisma.supplier.findUnique({
            where: { id: inv.Supplier_N },
            select: { id: true, Supplier: true },
          })
          ;(inv as any).supplierName = supplier?.Supplier || null;
        }
      }
    }

    if (!type || isSell) {
      sellInvoices = await prisma.sellkp.findMany({
        where: isSell ? where : { ZfFlage: false },
        skip: isSell ? skip : undefined,
        take: isSell ? Number(pageSize) : undefined,
        orderBy: { id: 'desc' },
      });
      for (const inv of sellInvoices) {
        if (inv.Customer_N) {
          const customer = await prisma.customer.findUnique({
            where: { id: inv.Customer_N },
            select: { id: true, Customer: true },
          })
          ;(inv as any).customerName = customer?.Customer || null;
        }
      }
    }

    const buyTotal = isBuy || !type ? await prisma.buykp.count({ where: isBuy ? where : { ZfFlage: false } }) : 0;
    const sellTotal = isSell ? await prisma.sellkp.count({ where: isSell ? where : { ZfFlage: false } }) : 0;

    const items = [
      ...buyInvoices.map((inv: any) => ({
        ...inv,
        invoiceType: '采购发票',
        type: 'buy',
        partyId: inv.Supplier_N,
        partyName: inv.supplierName,
        amount: inv.Money_kp ? Number(inv.Money_kp) : 0,
        taxAmount: inv.Money_tax ? Number(inv.Money_tax) : 0,
      })),
      ...sellInvoices.map((inv: any) => ({
        ...inv,
        invoiceType: '销售发票',
        type: 'sell',
        partyId: inv.Customer_N,
        partyName: inv.customerName,
        amount: inv.Money_kp ? Number(inv.Money_kp) : 0,
        taxAmount: inv.Money_tax ? Number(inv.Money_tax) : 0,
      })),
    ].sort((a, b) => b.id - a.id);

    const total = isBuy ? buyTotal : isSell ? sellTotal : buyTotal + sellTotal;

    res.json({
      code: 0,
      message: 'success',
      data: {
        items: items.slice(0, Number(pageSize)),
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/buy/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const invoice = await prisma.buykp.findUnique({
      where: { id: Number(id) },
    });

    if (!invoice) {
      return res.status(404).json({
        code: 404,
        message: '采购发票不存在',
        data: null,
      });
    }

    let supplierName = null;
    if (invoice.Supplier_N) {
      const supplier = await prisma.supplier.findUnique({
        where: { id: invoice.Supplier_N },
        select: { id: true, Supplier: true },
      });
      supplierName = supplier?.Supplier || null;
    }

    res.json({
      code: 0,
      message: 'success',
      data: {
        ...invoice,
        supplierName,
        invoiceType: '采购发票',
        type: 'buy',
        amount: invoice.Money_kp ? Number(invoice.Money_kp) : 0,
        taxAmount: invoice.Money_tax ? Number(invoice.Money_tax) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/sell/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const invoice = await prisma.sellkp.findUnique({
      where: { id: Number(id) },
    });

    if (!invoice) {
      return res.status(404).json({
        code: 404,
        message: '销售发票不存在',
        data: null,
      });
    }

    let customerName = null;
    if (invoice.Customer_N) {
      const customer = await prisma.customer.findUnique({
        where: { id: invoice.Customer_N },
        select: { id: true, Customer: true },
      });
      customerName = customer?.Customer || null;
    }

    res.json({
      code: 0,
      message: 'success',
      data: {
        ...invoice,
        customerName,
        invoiceType: '销售发票',
        type: 'sell',
        amount: invoice.Money_kp ? Number(invoice.Money_kp) : 0,
        taxAmount: invoice.Money_tax ? Number(invoice.Money_tax) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/buy', async (req, res, next) => {
  try {
    const { body } = req;

    const maxItem = await prisma.buykp.findFirst({
      orderBy: { id: 'desc' },
      select: { KpNo: true },
    });

    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    let nextNo = 1;
    if (maxItem?.KpNo) {
      const lastNo = parseInt(maxItem.KpNo.replace('BKP', '').slice(0, 8) === dateStr ? maxItem.KpNo.slice(-4) : '0', 10);
      if (!isNaN(lastNo)) {
        nextNo = lastNo + 1;
      }
    }
    const KpNo = `BKP${dateStr}${String(nextNo).padStart(4, '0')}`;

    const invoice = await prisma.buykp.create({
      data: {
        KpNo,
        KpDate: body.invoiceDate || new Date().toISOString().slice(0, 10),
        Supplier_N: body.partyId ? Number(body.partyId) : null,
        Money_kp: body.amount ? Number(body.amount) : null,
        Invoicetype: body.invoiceTypeCategory || null,
        Money_tax: body.taxAmount ? Number(body.taxAmount) : null,
        No_kp: body.invoiceNo || null,
        Operator: body.operator || null,
        Date_opr: new Date().toISOString().slice(0, 10),
        Bz: body.remark || null,
        ZfFlage: false,
        Flage_pass: false,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: invoice,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/sell', async (req, res, next) => {
  try {
    const { body } = req;

    const maxItem = await prisma.sellkp.findFirst({
      orderBy: { id: 'desc' },
      select: { KpNo: true },
    });

    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    let nextNo = 1;
    if (maxItem?.KpNo) {
      const lastNo = parseInt(maxItem.KpNo.replace('SKP', '').slice(0, 8) === dateStr ? maxItem.KpNo.slice(-4) : '0', 10);
      if (!isNaN(lastNo)) {
        nextNo = lastNo + 1;
      }
    }
    const KpNo = `SKP${dateStr}${String(nextNo).padStart(4, '0')}`;

    const invoice = await prisma.sellkp.create({
      data: {
        KpNo,
        KpDate: body.invoiceDate || new Date().toISOString().slice(0, 10),
        Customer_N: body.partyId ? Number(body.partyId) : null,
        Money_kp: body.amount ? Number(body.amount) : null,
        Invoicetype: body.invoiceTypeCategory || null,
        Money_tax: body.taxAmount ? Number(body.taxAmount) : null,
        No_kp: body.invoiceNo || null,
        Operator: body.operator || null,
        Date_opr: new Date().toISOString().slice(0, 10),
        Bz: body.remark || null,
        ZfFlage: false,
        Flage_pass: false,
      },
    });

    res.json({
      code: 0,
      message: 'success',
      data: invoice,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/buy/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { body } = req;

    const invoice = await prisma.buykp.findUnique({ where: { id: Number(id) } });

    if (!invoice) {
      return res.status(404).json({
        code: 404,
        message: '采购发票不存在',
        data: null,
      });
    }

    if (invoice.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的发票不能修改',
        data: null,
      });
    }

    const updateData: Record<string, unknown> = {};
    if (body.invoiceDate !== undefined) {updateData.KpDate = body.invoiceDate;}
    if (body.partyId !== undefined) {updateData.Supplier_N = body.partyId ? Number(body.partyId) : null;}
    if (body.amount !== undefined) {updateData.Money_kp = body.amount ? Number(body.amount) : null;}
    if (body.invoiceTypeCategory !== undefined) {updateData.Invoicetype = body.invoiceTypeCategory;}
    if (body.taxAmount !== undefined) {updateData.Money_tax = body.taxAmount ? Number(body.taxAmount) : null;}
    if (body.invoiceNo !== undefined) {updateData.No_kp = body.invoiceNo;}
    if (body.remark !== undefined) {updateData.Bz = body.remark;}

    const updated = await prisma.buykp.update({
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

router.put('/sell/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { body } = req;

    const invoice = await prisma.sellkp.findUnique({ where: { id: Number(id) } });

    if (!invoice) {
      return res.status(404).json({
        code: 404,
        message: '销售发票不存在',
        data: null,
      });
    }

    if (invoice.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的发票不能修改',
        data: null,
      });
    }

    const updateData: Record<string, unknown> = {};
    if (body.invoiceDate !== undefined) {updateData.KpDate = body.invoiceDate;}
    if (body.partyId !== undefined) {updateData.Customer_N = body.partyId ? Number(body.partyId) : null;}
    if (body.amount !== undefined) {updateData.Money_kp = body.amount ? Number(body.amount) : null;}
    if (body.invoiceTypeCategory !== undefined) {updateData.Invoicetype = body.invoiceTypeCategory;}
    if (body.taxAmount !== undefined) {updateData.Money_tax = body.taxAmount ? Number(body.taxAmount) : null;}
    if (body.invoiceNo !== undefined) {updateData.No_kp = body.invoiceNo;}
    if (body.remark !== undefined) {updateData.Bz = body.remark;}

    const updated = await prisma.sellkp.update({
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

router.put('/buy/:id/pass', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { operator } = req.body;

    const invoice = await prisma.buykp.findUnique({ where: { id: Number(id) } });

    if (!invoice) {
      return res.status(404).json({
        code: 404,
        message: '采购发票不存在',
        data: null,
      });
    }

    if (invoice.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '该发票已审核',
        data: null,
      });
    }

    const updated = await prisma.buykp.update({
      where: { id: Number(id) },
      data: {
        Flage_pass: true,
        Operator_pass: operator || null,
        Date_pass: new Date().toISOString().slice(0, 10),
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

router.put('/sell/:id/pass', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { operator } = req.body;

    const invoice = await prisma.sellkp.findUnique({ where: { id: Number(id) } });

    if (!invoice) {
      return res.status(404).json({
        code: 404,
        message: '销售发票不存在',
        data: null,
      });
    }

    if (invoice.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '该发票已审核',
        data: null,
      });
    }

    const updated = await prisma.sellkp.update({
      where: { id: Number(id) },
      data: {
        Flage_pass: true,
        Operator_pass: operator || null,
        Date_pass: new Date().toISOString().slice(0, 10),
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

router.delete('/buy/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const invoice = await prisma.buykp.findUnique({ where: { id: Number(id) } });

    if (!invoice) {
      return res.status(404).json({
        code: 404,
        message: '采购发票不存在',
        data: null,
      });
    }

    if (invoice.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的发票不能删除',
        data: null,
      });
    }

    await prisma.buykp.update({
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

router.delete('/sell/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const invoice = await prisma.sellkp.findUnique({ where: { id: Number(id) } });

    if (!invoice) {
      return res.status(404).json({
        code: 404,
        message: '销售发票不存在',
        data: null,
      });
    }

    if (invoice.Flage_pass) {
      return res.status(400).json({
        code: 400,
        message: '已审核的发票不能删除',
        data: null,
      });
    }

    await prisma.sellkp.update({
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