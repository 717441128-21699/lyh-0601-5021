import { Router, type Request, type Response } from 'express'
import { dataStore } from '../services/dataStore.js'

const router = Router()

router.get('/dashboard', (req: Request, res: Response): void => {
  const stats = dataStore.getDashboardStats()
  const alerts = dataStore.getAlerts()
  res.json({
    success: true,
    data: {
      stats,
      alerts,
    },
  })
})

router.get('/daily', (req: Request, res: Response): void => {
  const date = req.query.date as string
  const days = parseInt(req.query.days as string) || 7
  
  if (days > 1) {
    const reports = dataStore.getDailyReports(days)
    res.json({ success: true, data: reports })
  } else {
    const report = dataStore.getDailyReport(date)
    if (!report) {
      res.status(404).json({ success: false, error: '日报不存在' })
      return
    }
    res.json({ success: true, data: report })
  }
})

router.get('/monthly', (req: Request, res: Response): void => {
  const report = dataStore.getMonthlyReport(req.query.month as string)
  if (!report) {
    res.status(404).json({ success: false, error: '月报不存在' })
    return
  }
  res.json({ success: true, data: report })
})

router.get('/export', (req: Request, res: Response): void => {
  const type = req.query.type as string || 'excel'
  res.json({
    success: true,
    message: `导出${type.toUpperCase()}成功`,
    downloadUrl: `/api/reports/download/sample.${type}`,
  })
})

export default router
