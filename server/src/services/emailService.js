import nodemailer from 'nodemailer'

export const REQUIRED_ORDER_ALERT_RECIPIENTS = [
  'darshilsharma214@gmail.com',
  'rp8279976@gmail.com',
]

let cachedTransporter = null
let cachedTransporterKey = ''

function formatINR(amount) {
  return `₹${Math.round(Number(amount) || 0).toLocaleString('en-IN')}`
}

function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function getOrderAlertRecipients() {
  const extraRaw = String(process.env.ORDER_ALERT_RECIPIENTS || '')
  const extra = extraRaw
    .split(',')
    .map((addr) => addr.trim().toLowerCase())
    .filter((addr) => addr && addr.includes('@'))

  return Array.from(new Set([...REQUIRED_ORDER_ALERT_RECIPIENTS, ...extra]))
}

function getSmtpConfig() {
  const host = (process.env.SMTP_HOST || '').trim()
  const port = Number(process.env.SMTP_PORT || 465)
  const user = (process.env.SMTP_USER || '').trim()
  const pass = (process.env.SMTP_PASS || '').trim()
  const secureEnv = String(process.env.SMTP_SECURE || '').trim().toLowerCase()
  const secure = secureEnv ? secureEnv === 'true' : port === 465
  const from = (process.env.EMAIL_FROM || user || 'AERVÈ Orders <orders@aerve.in>').trim()

  return {
    host,
    port: Number.isFinite(port) && port > 0 ? port : 465,
    user,
    pass,
    secure,
    from,
    isConfigured: Boolean(host && user && pass),
  }
}

function getSmtpTransporter(smtpConfig) {
  const key = `${smtpConfig.host}:${smtpConfig.port}:${smtpConfig.user}:${smtpConfig.secure}`
  if (cachedTransporter && cachedTransporterKey === key) {
    return cachedTransporter
  }
  cachedTransporter = nodemailer.createTransport({
    host: smtpConfig.host,
    port: smtpConfig.port,
    secure: smtpConfig.secure,
    auth: {
      user: smtpConfig.user,
      pass: smtpConfig.pass,
    },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  })
  cachedTransporterKey = key
  return cachedTransporter
}

export function buildOrderAlertEmailContent({
  order,
  customer,
  shippingAddress,
  fulfillment,
}) {
  const addr = shippingAddress || {}
  const createdDate = order?.createdAt ? new Date(order.createdAt) : new Date()
  const timestampIst = createdDate.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  const timestampIso = createdDate.toISOString()

  const customerName = addr.fullName || customer?.fullName || 'AERVÈ Member'
  const customerEmail = customer?.email || 'N/A'
  const customerPhone = addr.phone || customer?.phone || 'N/A'

  const addressLines = [
    [addr.houseNo, addr.street].filter(Boolean).join(', '),
    addr.landmark ? `Landmark: ${addr.landmark}` : '',
    [addr.city, addr.state, addr.pincode].filter(Boolean).join(', '),
    addr.addressType ? `Address Type: ${addr.addressType}` : '',
  ].filter(Boolean)

  const items = Array.isArray(order?.items) ? order.items : []
  const itemsText = items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.title} | Color: ${item.selectedColor} | Size: ${item.selectedSize} | SKU: ${item.sku} | Qty: ${item.quantity} | Unit: ${formatINR(item.unitPrice)} | Line Total: ${formatINR(item.lineTotal)}`
    )
    .join('\n')

  const fulfillmentLine = fulfillment
    ? `${fulfillment.provider || 'QIKINK'} (${fulfillment.syncStatus || 'PENDING_SYNC'}${
        fulfillment.fulfillmentStatus ? ` · ${fulfillment.fulfillmentStatus}` : ''
      }${fulfillment.qikinkOrderId ? ` · Qikink ID: ${fulfillment.qikinkOrderId}` : ''})`
    : 'QIKINK (PENDING_SYNC)'

  const subject = `[AERVÈ Order Alert] ${order.orderNumber} — ${formatINR(order.finalTotal)} (${customerName})`

  const text = [
    'AERVÈ — NEW ORDER ALERT',
    '========================================',
    `Order Number : ${order.orderNumber}`,
    `Order ID     : ${order.id}`,
    `Timestamp    : ${timestampIst} IST (${timestampIso})`,
    `Order Status : ${order.status}`,
    `Payment      : ${order.paymentMethod}`,
    `Fulfillment  : ${fulfillmentLine}`,
    '',
    'CUSTOMER DETAILS',
    '----------------------------------------',
    `Name  : ${customerName}`,
    `Email : ${customerEmail}`,
    `Phone : +91 ${customerPhone}`,
    '',
    'SHIPPING ADDRESS',
    '----------------------------------------',
    ...addressLines,
    '',
    'ORDERED ITEMS',
    '----------------------------------------',
    itemsText || 'No items',
    '',
    'PRICING SUMMARY',
    '----------------------------------------',
    `Subtotal       : ${formatINR(order.subtotal)}`,
    `Coupon / Disc. : ${order.couponCode ? `${order.couponCode} (-${formatINR(order.discountAmount)})` : formatINR(order.discountAmount || 0)}`,
    `Shipping Fee   : ${order.shippingFee > 0 ? formatINR(order.shippingFee) : 'Complimentary (₹0)'}`,
    `Payable Total  : ${formatINR(order.finalTotal)}`,
  ].join('\n')

  const itemsRowsHtml = items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #262626;color:#ffffff;font-size:13px;">
          <strong>${escapeHtml(item.title)}</strong><br/>
          <span style="color:#a5a5a5;font-size:12px;">Color: ${escapeHtml(item.selectedColor)} · Size: ${escapeHtml(item.selectedSize)}</span><br/>
          <span style="color:#7e7e7e;font-family:monospace;font-size:11px;">SKU: ${escapeHtml(item.sku)}</span>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #262626;color:#ffffff;text-align:center;font-family:monospace;font-size:13px;">${item.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #262626;color:#d4d4d4;text-align:right;font-family:monospace;font-size:13px;">${escapeHtml(formatINR(item.unitPrice))}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #262626;color:#ffffff;text-align:right;font-family:monospace;font-size:13px;"><strong>${escapeHtml(formatINR(item.lineTotal))}</strong></td>
      </tr>`
    )
    .join('')

  const html = `
  <div style="background:#050505;color:#ffffff;font-family:Inter,Segoe UI,Helvetica,Arial,sans-serif;padding:28px 16px;">
    <div style="max-width:640px;margin:0 auto;background:#101010;border:1px solid #262626;padding:28px;">
      <p style="margin:0;font-size:11px;letter-spacing:0.26em;text-transform:uppercase;color:#a5a5a5;">AERVÈ ORDER ALERT</p>
      <h1 style="margin:8px 0 4px;font-size:22px;font-weight:600;color:#ffffff;">Order ${escapeHtml(order.orderNumber)}</h1>
      <p style="margin:0 0 20px;font-size:12px;color:#a5a5a5;">Order ID: <span style="font-family:monospace;color:#e5e5e5;">${escapeHtml(order.id)}</span> · ${escapeHtml(timestampIst)} IST</p>

      <table style="width:100%;border-collapse:collapse;background:#090909;border:1px solid #242424;margin-bottom:20px;">
        <tr>
          <td style="padding:12px 14px;border-bottom:1px solid #1f1f1f;font-size:12px;color:#a5a5a5;width:36%;">Customer</td>
          <td style="padding:12px 14px;border-bottom:1px solid #1f1f1f;font-size:13px;color:#ffffff;">${escapeHtml(customerName)} · ${escapeHtml(customerEmail)} · +91 ${escapeHtml(customerPhone)}</td>
        </tr>
        <tr>
          <td style="padding:12px 14px;border-bottom:1px solid #1f1f1f;font-size:12px;color:#a5a5a5;">Shipping Address</td>
          <td style="padding:12px 14px;border-bottom:1px solid #1f1f1f;font-size:13px;color:#e5e5e5;line-height:1.5;">${addressLines.map(escapeHtml).join('<br/>')}</td>
        </tr>
        <tr>
          <td style="padding:12px 14px;border-bottom:1px solid #1f1f1f;font-size:12px;color:#a5a5a5;">Payment &amp; Status</td>
          <td style="padding:12px 14px;border-bottom:1px solid #1f1f1f;font-size:13px;color:#ffffff;font-family:monospace;">${escapeHtml(order.status)} · ${escapeHtml(order.paymentMethod)}</td>
        </tr>
        <tr>
          <td style="padding:12px 14px;font-size:12px;color:#a5a5a5;">Fulfillment</td>
          <td style="padding:12px 14px;font-size:13px;color:#ffffff;font-family:monospace;">${escapeHtml(fulfillmentLine)}</td>
        </tr>
      </table>

      <table style="width:100%;border-collapse:collapse;background:#090909;border:1px solid #242424;margin-bottom:20px;">
        <thead>
          <tr style="background:#151515;">
            <th style="padding:10px 12px;text-align:left;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#a5a5a5;border-bottom:1px solid #262626;">Item</th>
            <th style="padding:10px 12px;text-align:center;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#a5a5a5;border-bottom:1px solid #262626;">Qty</th>
            <th style="padding:10px 12px;text-align:right;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#a5a5a5;border-bottom:1px solid #262626;">Unit</th>
            <th style="padding:10px 12px;text-align:right;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#a5a5a5;border-bottom:1px solid #262626;">Total</th>
          </tr>
        </thead>
        <tbody>${itemsRowsHtml}</tbody>
      </table>

      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <tr>
          <td style="padding:4px 0;color:#a5a5a5;">Subtotal</td>
          <td style="padding:4px 0;text-align:right;font-family:monospace;color:#ffffff;">${escapeHtml(formatINR(order.subtotal))}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;color:#a5a5a5;">Discount ${order.couponCode ? `(${escapeHtml(order.couponCode)})` : ''}</td>
          <td style="padding:4px 0;text-align:right;font-family:monospace;color:#34d399;">-${escapeHtml(formatINR(order.discountAmount || 0))}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;color:#a5a5a5;">Shipping Fee</td>
          <td style="padding:4px 0;text-align:right;font-family:monospace;color:#ffffff;">${order.shippingFee > 0 ? escapeHtml(formatINR(order.shippingFee)) : 'Complimentary'}</td>
        </tr>
        <tr>
          <td style="padding:10px 0 0;border-top:1px solid #262626;font-weight:600;color:#ffffff;text-transform:uppercase;letter-spacing:0.14em;font-size:12px;">Payable Total</td>
          <td style="padding:10px 0 0;border-top:1px solid #262626;text-align:right;font-family:monospace;font-size:16px;font-weight:600;color:#ffffff;">${escapeHtml(formatINR(order.finalTotal))}</td>
        </tr>
      </table>
    </div>
  </div>`

  return { subject, text, html }
}

/**
 * Sends a structured order alert email to both required admin recipients
 * (darshilsharma214@gmail.com & rp8279976@gmail.com).
 * Supports SMTP (Nodemailer) or Resend HTTP API. Never throws on error.
 */
export async function sendOrderNotificationEmails({
  order,
  customer,
  shippingAddress,
  fulfillment,
}) {
  const recipients = getOrderAlertRecipients()

  try {
    const { subject, text, html } = buildOrderAlertEmailContent({
      order,
      customer,
      shippingAddress,
      fulfillment,
    })

    const smtpConfig = getSmtpConfig()
    if (smtpConfig.isConfigured) {
      const transporter = getSmtpTransporter(smtpConfig)
      const info = await transporter.sendMail({
        from: smtpConfig.from,
        to: recipients.join(', '),
        subject,
        text,
        html,
      })

      console.info(
        `[Email] Order alert sent via SMTP for ${order.orderNumber} to [${recipients.join(', ')}] (messageId=${info.messageId})`
      )
      return {
        sent: true,
        skipped: false,
        provider: 'smtp',
        recipients,
        messageId: info.messageId,
      }
    }

    const resendApiKey = (process.env.RESEND_API_KEY || '').trim()
    if (resendApiKey) {
      const from = (process.env.EMAIL_FROM || 'AERVÈ Orders <onboarding@resend.dev>').trim()
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from,
          to: recipients,
          subject,
          html,
          text,
        }),
        signal: AbortSignal.timeout(8000),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(`Resend API error (${res.status}): ${data?.message || res.statusText}`)
      }

      console.info(
        `[Email] Order alert sent via Resend for ${order.orderNumber} to [${recipients.join(', ')}] (id=${data?.id})`
      )
      return {
        sent: true,
        skipped: false,
        provider: 'resend',
        recipients,
        messageId: data?.id || null,
      }
    }

    console.info(
      `[Email] Email transport not configured (set SMTP_* or RESEND_API_KEY). Skipped non-blocking order alert for ${order.orderNumber} -> intended recipients: [${recipients.join(', ')}].`
    )
    return {
      sent: false,
      skipped: true,
      provider: null,
      recipients,
      error: 'Email provider not configured.',
    }
  } catch (error) {
    console.error(
      `[Email] Non-blocking order alert failed for ${order?.orderNumber || 'unknown'}:`,
      error?.message || error
    )
    return {
      sent: false,
      skipped: false,
      provider: null,
      recipients,
      error: error?.message || 'Email send failed.',
    }
  }
}
