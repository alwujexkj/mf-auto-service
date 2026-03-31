import { Router } from 'express';
import ExcelJS from 'exceljs';
import { prisma } from '../lib/prisma';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/export', auth, async (req, res, next) => {
  try {
    const { keyword, partCode, name } = req.query;

    const where: Record<string, unknown> = {};

    if (keyword) {
      where.OR = [
        { Part_code: { contains: String(keyword) } },
        { Descript: { contains: String(keyword) } },
        { Pinyin: { contains: String(keyword) } },
      ];
    }

    if (partCode) {
      where.Part_code = { contains: String(partCode) };
    }

    if (name) {
      where.Descript = { contains: String(name) };
    }

    const items = await prisma.partinf.findMany({
      where,
      orderBy: { id: 'desc' },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('库存列表');

    worksheet.columns = [
      { header: '配件编码', key: 'Part_code', width: 15 },
      { header: '配件名称', key: 'Descript', width: 30 },
      { header: '规格', key: 'Model', width: 15 },
      { header: '单位', key: 'Dw', width: 10 },
      { header: '库存数量', key: 'Quantity', width: 12 },
      { header: '进价', key: 'Buy_price', width: 12 },
      { header: '售价', key: 'Sell_price', width: 12 },
      { header: '库存金额', key: 'Amount', width: 15 },
    ];

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).alignment = { horizontal: 'center' };

    items.forEach((item: any) => {
      worksheet.addRow({
        Part_code: item.Part_code || '',
        Descript: item.Descript || '',
        Model: item.Model || '',
        Dw: item.Dw || '',
        Quantity: Number(item.Quantity) || 0,
        Buy_price: Number(item.Buy_price) || 0,
        Sell_price: Number(item.Sell_price) || 0,
        Amount: (Number(item.Quantity) || 0) * (Number(item.Buy_price) || 0),
      });
    });

    const totalQty = items.reduce((sum: number, item: any) => sum + (Number(item.Quantity) || 0), 0);
    const totalAmount = items.reduce((sum: number, item: any) => sum + (Number(item.Quantity) || 0) * (Number(item.Buy_price) || 0), 0);
    
    const summaryRow = worksheet.addRow(['合计', '', '', '', totalQty, '', '', totalAmount]);
    summaryRow.font = { bold: true };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=stock_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
});

router.get('/', auth, async (req, res, next) => {
  try {
    const { keyword, partCode, name, page = '1', pageSize = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);
    const maxPageSize = Math.min(Number(pageSize), 100);

    const where: Record<string, unknown> = {};

    if (keyword) {
      where.OR = [
        { Part_code: { contains: String(keyword) } },
        { Descript: { contains: String(keyword) } },
        { Pinyin: { contains: String(keyword) } },
      ];
    }

    if (partCode) {
      where.Part_code = { contains: String(partCode) };
    }

    if (name) {
      where.Descript = { contains: String(name) };
    }

    const [items, total] = await Promise.all([
      prisma.partinf.findMany({
        where,
        skip,
        take: maxPageSize,
        orderBy: { id: 'desc' },
      }),
      prisma.partinf.count({ where }),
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
    const material = await prisma.partinf.findUnique({
      where: { id: Number(id) },
    });

    if (!material) {
      return res.status(404).json({
        code: 404,
        message: '配件不存在',
        data: null,
      });
    }

    res.json({
      code: 0,
      message: 'success',
      data: material,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { body } = req;
    
    const material = await prisma.partinf.create({
      data: {
        Part_code: body.partCode || '',
        Descript: body.name || '',
        Dw: body.unit || '',
        Quantity: body.quantity || 0,
        Buy_price: body.buyPrice || 0,
        Sell_price: body.sellPrice || 0,
        Pinyin: body.pinyin || '',
      },
    });
    
    res.json({
      code: 0,
      message: 'success',
      data: material,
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
    if (body.partCode !== undefined) {updateData.Part_code = body.partCode;}
    if (body.name !== undefined) {updateData.Descript = body.name;}
    if (body.unit !== undefined) {updateData.Dw = body.unit;}
    if (body.quantity !== undefined) {updateData.Quantity = body.quantity;}
    if (body.buyPrice !== undefined) {updateData.Buy_price = body.buyPrice;}
    if (body.sellPrice !== undefined) {updateData.Sell_price = body.sellPrice;}
    if (body.pinyin !== undefined) {updateData.Pinyin = body.pinyin;}

    const material = await prisma.partinf.update({
      where: { id: Number(id) },
      data: updateData,
    });
    
    res.json({
      code: 0,
      message: 'success',
      data: material,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.partinf.delete({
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

router.put('/:id/stock', auth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type, quantity } = req.body;
    
    const material = await prisma.partinf.findUnique({
      where: { id: Number(id) },
    });
    
    if (!material) {
      return res.status(404).json({
        code: 404,
        message: '配件不存在',
        data: null,
      });
    }

    const currentQty = Number(material.Quantity) || 0;
    const newQty = type === 'in' ? currentQty + Number(quantity) : currentQty - Number(quantity);

    if (newQty < 0) {
      return res.status(400).json({
        code: 400,
        message: '库存不足',
        data: null,
      });
    }

    const updated = await prisma.partinf.update({
      where: { id: Number(id) },
      data: { Quantity: newQty },
    });

    res.json({
      code: 0,
      message: 'success',
      data: {
        ...updated,
        previousQuantity: currentQty,
        changeQuantity: quantity,
        operation: type,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;