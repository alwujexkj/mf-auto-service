import { Router, Request, Response } from 'express';
import { exportService } from '../services/export.service';
import { auth } from '../middleware/auth';

const router = Router();

router.use(auth);

router.get('/cars', async (req: Request, res: Response) => {
  try {
    const result = await exportService.exportCars(req);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send('\uFEFF' + result.content); // BOM for Excel UTF-8
  } catch (error) {
    console.error('Export cars error:', error);
    res.status(500).json({ code: -1, message: '导出失败' });
  }
});

router.get('/materials', async (req: Request, res: Response) => {
  try {
    const result = await exportService.exportMaterials(req);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send('\uFEFF' + result.content);
  } catch (error) {
    console.error('Export materials error:', error);
    res.status(500).json({ code: -1, message: '导出失败: ' + (error as Error).message });
  }
});

router.get('/customers', async (req: Request, res: Response) => {
  try {
    const result = await exportService.exportCustomers(req);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send('\uFEFF' + result.content);
  } catch (error) {
    console.error('Export customers error:', error);
    res.status(500).json({ code: -1, message: '导出失败' });
  }
});

router.get('/suppliers', async (req: Request, res: Response) => {
  try {
    const result = await exportService.exportSuppliers(req);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send('\uFEFF' + result.content);
  } catch (error) {
    console.error('Export suppliers error:', error);
    res.status(500).json({ code: -1, message: '导出失败' });
  }
});

router.get('/employees', async (req: Request, res: Response) => {
  try {
    const result = await exportService.exportEmployees(req);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send('\uFEFF' + result.content);
  } catch (error) {
    console.error('Export employees error:', error);
    res.status(500).json({ code: -1, message: '导出失败' });
  }
});

router.get('/repair-orders', async (req: Request, res: Response) => {
  try {
    const result = await exportService.exportRepairOrders(req);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send('\uFEFF' + result.content);
  } catch (error) {
    console.error('Export repair orders error:', error);
    res.status(500).json({ code: -1, message: '导出失败' });
  }
});

router.get('/users', async (req: Request, res: Response) => {
  try {
    const result = await exportService.exportUsers(req);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send('\uFEFF' + result.content);
  } catch (error) {
    console.error('Export users error:', error);
    res.status(500).json({ code: -1, message: '导出失败' });
  }
});

router.get('/audit-logs', async (req: Request, res: Response) => {
  try {
    const result = await exportService.exportAuditLogs(req);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send('\uFEFF' + result.content);
  } catch (error) {
    console.error('Export audit logs error:', error);
    res.status(500).json({ code: -1, message: '导出失败' });
  }
});

export default router;