import crypto from 'crypto'
import { prisma } from '../lib/prisma.js'

const DEFAULT_ENDPOINTS = {
  sandbox: {
    baseUrl: 'https://sandbox.qikink.com/api/v1',
    authUrl: 'https://sandbox.qikink.com/api/token',
    ordersPath: '/order/create',
    statusPath: '/order',
  },
  production: {
    baseUrl: 'https://api.qikink.com/api/v1',
    authUrl: 'https://api.qikink.com/api/token',
    ordersPath: '/order/create',
    statusPath: '/order',
  },
}

const REQUEST_TIMEOUT_MS = 10000

let cachedToken = null
let cachedTokenMode = null
let tokenExpiresAt = 0

function normalizeMode(rawMode) {
  const normalized = String(rawMode || 'sandbox').trim().toLowerCase()
  return normalized === 'production' || normalized === 'live' ? 'production' : 'sandbox'
}

export function getQikinkConfig() {
  const mode = normalizeMode(process.env.QIKINK_MODE)
  const defaults = DEFAULT_ENDPOINTS[mode]
  const clientId = (process.env.QIKINK_CLIENT_ID || '').trim()
  const clientSecret = (process.env.QIKINK_CLIENT_SECRET || '').trim()
  const webhookSecret = (process.env.QIKINK_WEBHOOK_SECRET || '').trim()

  return {
    mode,
    baseUrl: (process.env.QIKINK_API_BASE_URL || defaults.baseUrl).trim().replace(/\/+$/, ''),
    authUrl: (process.env.QIKINK_AUTH_URL || defaults.authUrl).trim(),
    ordersPath: (process.env.QIKINK_ORDERS_PATH || defaults.ordersPath).trim(),
    statusPath: (process.env.QIKINK_STATUS_PATH || defaults.statusPath).trim(),
    clientId,
    clientSecret,
    webhookSecret,
    isConfigured: Boolean(clientId && clientSecret),
  }
}

function parseShippingSnapshot(rawSnapshot) {
  try {
    return typeof rawSnapshot === 'string' ? JSON.parse(rawSnapshot) : rawSnapshot || {}
  } catch {
    return {}
  }
}

function mapQikinkStatusToOrderStatus(rawStatus, fallbackOrderStatus) {
  const normalized = String(rawStatus || '').trim().toUpperCase()
  if (['DELIVERED'].includes(normalized)) return 'DELIVERED'
  if (['SHIPPED', 'DISPATCHED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(normalized)) {
    return 'SHIPPED'
  }
  if (['CONFIRMED', 'ACCEPTED', 'IN_PRODUCTION', 'PRINTING', 'PRINTED', 'PACKED', 'MANIFESTED', 'PROCESSING'].includes(normalized)) {
    return 'PROCESSING'
  }
  if (['CANCELLED', 'CANCELED', 'REJECTED', 'RTO', 'RETURNED'].includes(normalized)) {
    return 'CANCELLED'
  }
  return fallbackOrderStatus
}

/**
 * Authenticates against Qikink using QIKINK_CLIENT_ID and QIKINK_CLIENT_SECRET.
 * Caches Bearer access token safely in memory per mode.
 */
export async function getAccessToken({ forceRefresh = false } = {}) {
  const config = getQikinkConfig()

  if (!config.isConfigured) {
    throw new Error('Qikink API credentials missing (QIKINK_CLIENT_ID / QIKINK_CLIENT_SECRET).')
  }

  const now = Date.now()
  if (!forceRefresh && cachedToken && cachedTokenMode === config.mode && now < tokenExpiresAt - 30000) {
    return { token: cachedToken, config }
  }

  const response = await fetch(config.authUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ClientId: config.clientId,
      client_id: config.clientId,
    },
    body: JSON.stringify({
      ClientId: config.clientId,
      client_secret: config.clientSecret,
      client_id: config.clientId,
      clientSecret: config.clientSecret,
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      `Qikink auth failed (${response.status}): ${data?.message || data?.error || response.statusText}`
    )
  }

  const token =
    data?.Accesstoken ||
    data?.access_token ||
    data?.accessToken ||
    data?.token ||
    data?.data?.access_token ||
    data?.data?.token

  if (!token) {
    throw new Error('Qikink auth response did not include an access token.')
  }

  const expiresInSeconds = Number(data?.expires_in || data?.expiresIn || 3300)
  cachedToken = token
  cachedTokenMode = config.mode
  tokenExpiresAt = Date.now() + Math.max(60, expiresInSeconds) * 1000

  return { token, config }
}

/**
 * Maps an internal AERVÈ Order + items into Qikink's fulfillment payload shape.
 */
export function mapOrderToQikinkPayload(order) {
  const shipping = parseShippingSnapshot(order.shippingSnapshot)
  const fullName = String(shipping.fullName || order.user?.fullName || 'AERVE Customer').trim()
  const nameParts = fullName.split(/\s+/)
  const firstName = nameParts[0] || 'AERVE'
  const lastName = nameParts.slice(1).join(' ') || '.'
  const addressLine1 = [shipping.houseNo, shipping.street].filter(Boolean).join(', ')
  const addressLine2 = shipping.landmark ? `Near ${shipping.landmark}` : ''

  const paymentMethod = String(order.paymentMethod || 'COD_PREVIEW').toUpperCase()
  const isCod = paymentMethod.includes('COD')

  return {
    order_number: order.orderNumber,
    order_reference: order.orderNumber,
    qikink_shipping: true,
    gateway: isCod ? 'COD' : 'Prepaid',
    payment_mode: isCod ? 'cod' : 'prepaid',
    total_order_value: String(order.finalTotal),
    discount_amount: String(order.discountAmount || 0),
    shipping_charges: String(order.shippingFee || 0),
    shipping_address: {
      first_name: firstName,
      last_name: lastName,
      name: fullName,
      address1: addressLine1,
      address_line_1: addressLine1,
      address2: addressLine2,
      address_line_2: addressLine2,
      city: shipping.city || '',
      province: shipping.state || '',
      state: shipping.state || '',
      zip: shipping.pincode || '',
      pincode: shipping.pincode || '',
      phone: shipping.phone || order.user?.phone || '',
      email: order.user?.email || '',
      country_code: 'IN',
    },
    line_items: (order.items || []).map((item) => ({
      search_from_my_products: 1,
      sku: item.sku,
      title: item.title,
      size: item.selectedSize,
      color: item.selectedColor,
      quantity: item.quantity,
      price: String(item.unitPrice),
    })),
  }
}

/**
 * Ensures a Fulfillment record exists immediately on order creation so tracking never breaks.
 */
export async function ensurePendingFulfillment(orderId) {
  const config = getQikinkConfig()
  return prisma.fulfillment.upsert({
    where: { orderId },
    update: {},
    create: {
      orderId,
      provider: 'QIKINK',
      mode: config.mode,
      syncStatus: 'PENDING_SYNC',
      fulfillmentStatus: 'PENDING',
    },
  })
}

/**
 * Pushes a placed order to Qikink.
 * Never throws to crash checkout; logs errors and records PENDING_SYNC / SYNC_FAILED safely.
 */
export async function createQikinkOrder(orderId) {
  const config = getQikinkConfig()
  let fulfillment = null

  try {
    fulfillment = await ensurePendingFulfillment(orderId)

    if (fulfillment.syncStatus === 'SYNCED' && fulfillment.qikinkOrderId) {
      return fulfillment
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
        items: true,
      },
    })

    if (!order) {
      console.warn(`[Qikink] Order ${orderId} not found during fulfillment sync.`)
      return fulfillment
    }

    const payload = mapOrderToQikinkPayload(order)

    if (!config.isConfigured) {
      const updated = await prisma.fulfillment.update({
        where: { orderId },
        data: {
          mode: config.mode,
          syncStatus: 'PENDING_SYNC',
          lastSyncError:
            'Qikink credentials not configured (set QIKINK_CLIENT_ID and QIKINK_CLIENT_SECRET on Render to enable automatic push).',
          rawPayload: JSON.stringify(payload),
        },
      })
      console.info(
        `[Qikink] Order ${order.orderNumber} queued as PENDING_SYNC (credentials not configured, mode=${config.mode}).`
      )
      return updated
    }

    const { token } = await getAccessToken()
    const targetUrl = `${config.baseUrl}${config.ordersPath}`

    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ClientId: config.clientId,
        Accesstoken: token,
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      const errMessage = `Qikink order create failed (${response.status}): ${
        data?.message || data?.error || response.statusText
      }`
      console.error(`[Qikink] ${errMessage}`, { orderNumber: order.orderNumber, mode: config.mode })

      return prisma.fulfillment.update({
        where: { orderId },
        data: {
          mode: config.mode,
          syncStatus: 'SYNC_FAILED',
          lastSyncError: errMessage.slice(0, 500),
          lastSyncedAt: new Date(),
          rawPayload: JSON.stringify({ request: payload, response: data }),
        },
      })
    }

    const qikinkOrderId = String(
      data?.order_id || data?.qikink_order_id || data?.data?.order_id || data?.id || ''
    ).trim() || null

    const qikinkOrderNumber = String(
      data?.order_number || data?.data?.order_number || order.orderNumber
    ).trim()

    const fulfillmentStatus = String(
      data?.status || data?.order_status || data?.data?.status || 'CONFIRMED'
    )
      .trim()
      .toUpperCase()

    const updatedFulfillment = await prisma.fulfillment.update({
      where: { orderId },
      data: {
        mode: config.mode,
        syncStatus: 'SYNCED',
        qikinkOrderId,
        qikinkOrderNumber,
        fulfillmentStatus,
        awbNumber: data?.awb || data?.awb_number || data?.tracking_number || null,
        courierName: data?.courier || data?.courier_name || null,
        trackingUrl: data?.tracking_url || null,
        lastSyncError: null,
        lastSyncedAt: new Date(),
        rawPayload: JSON.stringify({ request: payload, response: data }),
      },
    })

    const nextOrderStatus = mapQikinkStatusToOrderStatus(fulfillmentStatus, order.status)
    if (nextOrderStatus !== order.status) {
      await prisma.order.update({
        where: { id: order.id },
        data: { status: nextOrderStatus },
      })
    }

    console.info(
      `[Qikink] Synced order ${order.orderNumber} -> qikinkOrderId=${qikinkOrderId || 'N/A'} (${config.mode})`
    )
    return updatedFulfillment
  } catch (error) {
    const errMessage = error?.message || 'Unexpected error communicating with Qikink API.'
    console.error(`[Qikink] Order push failed safely for ${orderId}:`, errMessage)

    if (fulfillment) {
      try {
        return await prisma.fulfillment.update({
          where: { orderId },
          data: {
            mode: config.mode,
            syncStatus: 'SYNC_FAILED',
            lastSyncError: errMessage.slice(0, 500),
            lastSyncedAt: new Date(),
          },
        })
      } catch (dbErr) {
        console.error('[Qikink] Unable to persist SYNC_FAILED state:', dbErr?.message)
      }
    }

    return fulfillment
  }
}

/**
 * Fetches latest Qikink status for a synced order and persists AWB/tracking updates.
 */
export async function getQikinkOrderStatus(orderId) {
  const fulfillment = await prisma.fulfillment.findUnique({
    where: { orderId },
    include: { order: true },
  })

  if (!fulfillment) {
    return null
  }

  const config = getQikinkConfig()
  const lookupId = fulfillment.qikinkOrderId || fulfillment.order?.orderNumber

  if (!config.isConfigured || !lookupId) {
    return fulfillment
  }

  try {
    const { token } = await getAccessToken()
    const url = `${config.baseUrl}${config.statusPath}/${encodeURIComponent(lookupId)}`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ClientId: config.clientId,
        Accesstoken: token,
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      return fulfillment
    }

    const nextFulfillmentStatus = String(
      data?.status || data?.order_status || data?.data?.status || fulfillment.fulfillmentStatus
    )
      .trim()
      .toUpperCase()

    const updated = await prisma.fulfillment.update({
      where: { orderId },
      data: {
        fulfillmentStatus: nextFulfillmentStatus,
        awbNumber: data?.awb || data?.awb_number || data?.tracking_number || fulfillment.awbNumber,
        courierName: data?.courier || data?.courier_name || fulfillment.courierName,
        trackingUrl: data?.tracking_url || fulfillment.trackingUrl,
        lastSyncedAt: new Date(),
        lastSyncError: null,
      },
    })

    const mappedOrderStatus = mapQikinkStatusToOrderStatus(
      nextFulfillmentStatus,
      fulfillment.order.status
    )
    if (mappedOrderStatus !== fulfillment.order.status) {
      await prisma.order.update({
        where: { id: orderId },
        data: { status: mappedOrderStatus },
      })
    }

    return updated
  } catch (error) {
    console.warn(`[Qikink] Status poll skipped/failed for order ${orderId}:`, error?.message)
    return fulfillment
  }
}

/**
 * Timing-safe signature verification when QIKINK_WEBHOOK_SECRET is configured.
 */
export function verifyQikinkWebhookSignature(req) {
  const { webhookSecret } = getQikinkConfig()
  if (!webhookSecret) {
    return { verified: true, mode: 'unconfigured' }
  }

  const providedSignature = String(
    req.headers['x-qikink-signature'] ||
      req.headers['x-webhook-secret'] ||
      req.headers['x-signature'] ||
      ''
  ).trim()

  if (!providedSignature) {
    return { verified: false, reason: 'Missing webhook signature header.' }
  }

  // Support either direct shared secret header or HMAC-SHA256 hex digest of raw body
  const directBuf = Buffer.from(providedSignature)
  const secretBuf = Buffer.from(webhookSecret)
  if (directBuf.length === secretBuf.length && crypto.timingSafeEqual(directBuf, secretBuf)) {
    return { verified: true, mode: 'shared-secret' }
  }

  const rawBody = req.rawBody || Buffer.from(JSON.stringify(req.body || {}))
  const expectedHmac = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex')

  const expectedBuf = Buffer.from(expectedHmac)
  if (directBuf.length === expectedBuf.length && crypto.timingSafeEqual(directBuf, expectedBuf)) {
    return { verified: true, mode: 'hmac-sha256' }
  }

  return { verified: false, reason: 'Invalid webhook signature.' }
}

/**
 * Idempotently processes incoming Qikink fulfillment & shipment tracking webhooks.
 */
export async function handleQikinkWebhook(payload = {}) {
  const eventId = String(
    payload.event_id || payload.webhook_id || payload.idempotency_key || ''
  ).trim() || null

  const qikinkOrderId = String(
    payload.qikink_order_id || payload.order_id || payload.data?.order_id || ''
  ).trim() || null

  const orderNumber = String(
    payload.order_reference ||
      payload.order_number ||
      payload.merchant_order_id ||
      payload.data?.order_number ||
      ''
  ).trim() || null

  if (!qikinkOrderId && !orderNumber) {
    return { processed: false, status: 400, reason: 'Webhook missing order reference.' }
  }

  let fulfillment = null
  if (qikinkOrderId) {
    fulfillment = await prisma.fulfillment.findUnique({
      where: { qikinkOrderId },
      include: { order: true },
    })
  }

  if (!fulfillment && orderNumber) {
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { fulfillment: true },
    })
    if (order) {
      fulfillment = order.fulfillment
        ? { ...order.fulfillment, order }
        : {
            ...(await ensurePendingFulfillment(order.id)),
            order,
          }
    }
  }

  if (!fulfillment) {
    return {
      processed: false,
      status: 404,
      reason: `Order/Fulfillment not found for qikinkOrderId=${qikinkOrderId || 'N/A'}, orderNumber=${orderNumber || 'N/A'}.`,
    }
  }

  if (eventId && fulfillment.lastWebhookEventId === eventId) {
    return {
      processed: true,
      duplicate: true,
      orderNumber: fulfillment.order.orderNumber,
      fulfillment,
    }
  }

  const rawStatus =
    payload.status ||
    payload.fulfillment_status ||
    payload.order_status ||
    payload.event ||
    payload.data?.status ||
    fulfillment.fulfillmentStatus

  const normalizedFulfillmentStatus = String(rawStatus || 'CONFIRMED')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '_')

  const awbNumber =
    payload.awb ||
    payload.awb_number ||
    payload.tracking_number ||
    payload.data?.awb_number ||
    fulfillment.awbNumber

  const courierName =
    payload.courier ||
    payload.courier_name ||
    payload.carrier ||
    payload.data?.courier_name ||
    fulfillment.courierName

  const trackingUrl =
    payload.tracking_url || payload.data?.tracking_url || fulfillment.trackingUrl

  const updatedFulfillment = await prisma.fulfillment.update({
    where: { id: fulfillment.id },
    data: {
      syncStatus: 'SYNCED',
      qikinkOrderId: qikinkOrderId || fulfillment.qikinkOrderId,
      qikinkOrderNumber: orderNumber || fulfillment.qikinkOrderNumber,
      fulfillmentStatus: normalizedFulfillmentStatus,
      awbNumber: awbNumber || null,
      courierName: courierName || null,
      trackingUrl: trackingUrl || null,
      lastWebhookEventId: eventId || fulfillment.lastWebhookEventId,
      lastSyncError: null,
      lastSyncedAt: new Date(),
      rawPayload: JSON.stringify(payload),
    },
  })

  const nextOrderStatus = mapQikinkStatusToOrderStatus(
    normalizedFulfillmentStatus,
    fulfillment.order.status
  )
  if (nextOrderStatus !== fulfillment.order.status) {
    await prisma.order.update({
      where: { id: fulfillment.orderId },
      data: { status: nextOrderStatus },
    })
  }

  return {
    processed: true,
    duplicate: false,
    orderNumber: fulfillment.order.orderNumber,
    orderStatus: nextOrderStatus,
    fulfillment: updatedFulfillment,
  }
}
