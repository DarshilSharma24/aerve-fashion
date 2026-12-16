import { Router } from 'express'
import {
  getQikinkConfig,
  handleQikinkWebhook,
  verifyQikinkWebhookSignature,
} from '../services/qikinkService.js'

const router = Router()

/**
 * GET /api/webhooks/qikink/health
 * Safe non-secret diagnostic endpoint for verifying Qikink webhook URL reachability.
 */
router.get('/qikink/health', (_req, res) => {
  const { mode, isConfigured, webhookSecret } = getQikinkConfig()
  res.json({
    status: 'ok',
    provider: 'QIKINK',
    mode,
    apiCredentialsConfigured: isConfigured,
    webhookSignatureEnabled: Boolean(webhookSecret),
  })
})

/**
 * POST /api/webhooks/qikink
 * Receives Qikink fulfillment & shipment tracking updates (AWB, courier, status).
 */
router.post('/qikink', async (req, res, next) => {
  try {
    const authCheck = verifyQikinkWebhookSignature(req)
    if (!authCheck.verified) {
      return res.status(401).json({
        received: false,
        error: authCheck.reason,
      })
    }

    const result = await handleQikinkWebhook(req.body || {})
    if (!result.processed) {
      return res.status(result.status || 400).json({
        received: false,
        error: result.reason,
      })
    }

    return res.status(200).json({
      received: true,
      duplicate: Boolean(result.duplicate),
      orderNumber: result.orderNumber,
      orderStatus: result.orderStatus,
      fulfillmentStatus: result.fulfillment?.fulfillmentStatus,
      awbNumber: result.fulfillment?.awbNumber || null,
    })
  } catch (error) {
    next(error)
  }
})

export default router
