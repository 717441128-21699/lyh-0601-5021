import { Router, type Request, type Response } from 'express'
import { dataStore } from '../services/dataStore.js'

const router = Router()

router.get('/customer-levels', (req: Request, res: Response): void => {
  const levels = dataStore.getCustomerLevels()
  res.json({ success: true, data: levels })
})

router.put('/customer-levels/:id', (req: Request, res: Response): void => {
  res.json({ success: true, message: '客户等级更新成功' })
})

router.get('/logs', (req: Request, res: Response): void => {
  const page = parseInt(req.query.page as string) || 1
  const pageSize = parseInt(req.query.pageSize as string) || 20
  const module = req.query.module as string
  const result = dataStore.getLogs(page, pageSize, module)
  res.json({
    success: true,
    data: result.data,
    total: result.total,
    page,
    pageSize,
  })
})

export default router
