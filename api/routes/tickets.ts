import { Router, type Request, type Response } from 'express'
import { dataStore } from '../services/dataStore.js'

const router = Router()

router.get('/', (req: Request, res: Response): void => {
  const page = parseInt(req.query.page as string) || 1
  const pageSize = parseInt(req.query.pageSize as string) || 20
  const filters: Record<string, string> = {}
  
  if (req.query.customerId) filters.customerId = req.query.customerId as string
  if (req.query.status) filters.status = req.query.status as string
  if (req.query.customerLevel) filters.customerLevel = req.query.customerLevel as string
  if (req.query.slaCompliant) filters.slaCompliant = req.query.slaCompliant as string

  const result = dataStore.getTickets(page, pageSize, filters)
  res.json({
    success: true,
    data: result.data,
    total: result.total,
    page,
    pageSize,
  })
})

router.get('/:id', (req: Request, res: Response): void => {
  const ticket = dataStore.getTicketById(req.params.id)
  if (!ticket) {
    res.status(404).json({ success: false, error: '工单不存在' })
    return
  }
  res.json({ success: true, data: ticket })
})

router.post('/sync', (req: Request, res: Response): void => {
  const count = dataStore.syncTickets()
  res.json({ success: true, synced: count, message: `同步成功，新增 ${count} 条工单` })
})

export default router
