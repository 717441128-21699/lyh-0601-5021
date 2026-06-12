import { Router, type Request, type Response } from 'express'
import { dataStore } from '../services/dataStore.js'

const router = Router()

router.get('/violations', (req: Request, res: Response): void => {
  const page = parseInt(req.query.page as string) || 1
  const pageSize = parseInt(req.query.pageSize as string) || 20
  const result = dataStore.getViolations(page, pageSize)
  res.json({
    success: true,
    data: result.data,
    total: result.total,
    page,
    pageSize,
  })
})

router.get('/approvals', (req: Request, res: Response): void => {
  const page = parseInt(req.query.page as string) || 1
  const pageSize = parseInt(req.query.pageSize as string) || 20
  const status = req.query.status as string
  const result = dataStore.getApprovals(status, page, pageSize)
  res.json({
    success: true,
    data: result.data,
    total: result.total,
    page,
    pageSize,
  })
})

router.get('/approvals/:id', (req: Request, res: Response): void => {
  const approval = dataStore.getApprovalById(req.params.id)
  if (!approval) {
    res.status(404).json({ success: false, error: '审批单不存在' })
    return
  }
  res.json({ success: true, data: approval })
})

router.post('/approvals/:id/approve', (req: Request, res: Response): void => {
  const { level, approver, comment } = req.body
  const result = dataStore.approveApproval(req.params.id, level, approver || '当前用户', comment || '')
  if (!result) {
    res.status(404).json({ success: false, error: '审批单不存在' })
    return
  }
  res.json({ success: true, data: result, message: '审批通过' })
})

router.post('/approvals/:id/reject', (req: Request, res: Response): void => {
  const { level, approver, comment } = req.body
  const result = dataStore.rejectApproval(req.params.id, level, approver || '当前用户', comment || '')
  if (!result) {
    res.status(404).json({ success: false, error: '审批单不存在' })
    return
  }
  res.json({ success: true, data: result, message: '审批驳回' })
})

router.post('/approvals/generate', (req: Request, res: Response): void => {
  const count = dataStore.generateFineApprovals()
  res.json({ success: true, count, message: `生成了 ${count} 张罚款建议单` })
})

export default router
