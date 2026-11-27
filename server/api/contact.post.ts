// server/api/contact.post.ts
import { Resend } from 'resend'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  // Basic server-side validation
  if (!body?.name || !body?.email || !body?.message) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Name, email, and message are required.'
    })
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Please provide a valid email address.'
    })
  }

  const apiKey = config.resendApiKey
  if (!apiKey) {
    console.error('RESEND_API_KEY is not set in runtime config')
    throw createError({
      statusCode: 500,
      statusMessage: 'Email service is not configured. Please contact us directly at info@yemars.ng.'
    })
  }

  const resend = new Resend(apiKey)

  const toEmail = config.toEmail || 'info@yemars.ng'
  const fromEmail = 'Yemars Website <noreply@yemars.ng>'

  // Build the notification email
  const html = `
    <h2>New Contact Form Submission</h2>
    <p><strong>Name:</strong> ${escapeHtml(body.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(body.email)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(body.phone || 'Not provided')}</p>
    <p><strong>Service:</strong> ${escapeHtml(body.service || 'Not specified')}</p>
    <p><strong>Budget:</strong> ${escapeHtml(body.budget ? '₦' + body.budget : 'Not specified')}</p>
    <hr />
    <p><strong>Message:</strong></p>
    <p>${escapeHtml(body.message).replace(/\n/g, '<br />')}</p>
    <hr />
    <p style="color:#888;font-size:12px;">Sent from yemars.ng contact form at ${new Date().toISOString()}</p>
  `

  try {
    const result = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      replyTo: body.email,
      subject: `New enquiry from ${body.name}${body.service ? ' — ' + body.service : ''}`,
      html
    })

    if (result.error) {
      console.error('Resend error:', result.error)
      throw createError({
        statusCode: 500,
        statusMessage: 'Failed to send message. Please try again or email us directly at info@yemars.ng.'
      })
    }

    return { success: true, id: result.data?.id }
  } catch (err: any) {
    console.error('Contact form error:', err)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to send message. Please try again or email us directly at info@yemars.ng.'
    })
  }
})

function escapeHtml(str: string | undefined | null): string {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}