import { Router, Request, Response } from 'express';
import { auditService } from '../services/audit.service';
import { auth, checkPermission } from '../middleware/auth';

const router = Router();

router.get('/logs', auth, checkPermission('system:audit'), async (req: Request, res: Response) => {
  try {
    const { page, pageSize, userId, module, action, startDate, endDate } = req.query;
    
    const result = await auditService.list({
      page: page ? parseInt(page as string) : 1,
      pageSize: pageSize ? parseInt(pageSize as string) : 20,
      userId: userId ? parseInt(userId as string) : undefined,
      module: module as string,
      action: action as string,
      startDate: startDate as string,
      endDate: endDate as string,
    });
    
    res.json({ code: 0, data: result });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({ code: -1, message: '获取审计日志失败' });
  }
});

router.get('/stats', auth, checkPermission('system:audit'), async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    
    const stats = await auditService.getStats(
      startDate as string,
      endDate as string
    );
    
    res.json({ code: 0, data: stats });
  } catch (error) {
    console.error('Get audit stats error:', error);
    res.status(500).json({ code: -1, message: '获取统计信息失败' });
  }
});

router.get('/user/:id', auth, async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    const { page, pageSize } = req.query;
    
    const result = await auditService.getUserLogs(
      userId,
      page ? parseInt(page as string) : 1,
      pageSize ? parseInt(pageSize as string) : 20
    );
    
    res.json({ code: 0, data: result });
  } catch (error) {
    console.error('Get user audit logs error:', error);
    res.status(500).json({ code: -1, message: '获取用户日志失败' });
  }
});

export default router;