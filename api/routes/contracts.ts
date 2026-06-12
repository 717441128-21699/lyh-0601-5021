import { Router, type Request, type Response } from 'express'
import { dataStore } from '../services/dataStore.js'

const router = Router()

router.get('/', (req: Request, res: Response): void => {
  const contracts = dataStore.getContracts()
  res.json({ success: true, data: contracts })
})

router.get('/:id', (req: Request, res: Response): void => {
  const contract = dataStore.getContractById(req.params.id)
  if (!contract) {
    res.status(404).json({ success: false, error: '合同不存在' })
    return
  }
  res.json({ success: true, data: contract })
})

router.post('/upload', (req: Request, res: Response): void => {
  const { fileName, customerName, customerLevel } = req.body
  
  const parsedTerms = {
    responseSla: customerLevel === 'VIP' ? 15 : customerLevel === 'Premium' ? 30 : 60,
    resolutionSla: customerLevel === 'VIP' ? 120 : customerLevel === 'Premium' ? 240 : 480,
    finePerViolation: customerLevel === 'VIP' ? 2000 : customerLevel === 'Premium' ? 1000 : 500,
    fineMultiplier: 1.2,
  }

  res.json({
    success: true,
    message: '合同解析成功',
    parsedTerms,
    fileName,
  })
})

router.post('/', (req: Request, res: Response): void => {
  const newContract = dataStore.createContract(req.body)
  res.json({ success: true, data: newContract, message: '合同创建成功' })
})

router.put('/:id', (req: Request, res: Response): void => {
  const updated = dataStore.updateContract(req.params.id, req.body)
  if (!updated) {
    res.status(404).json({ success: false, error: '合同不存在' })
    return
  }
  res.json({ success: true, data: updated, message: '合同更新成功' })
})

router.post('/:id/activate', (req: Request, res: Response): void => {
  const activated = dataStore.activateContract(req.params.id)
  if (!activated) {
    res.status(404).json({ success: false, error: '合同不存在' })
    return
  }
  res.json({ success: true, data: activated, message: '合同已激活' })
})

export default router
