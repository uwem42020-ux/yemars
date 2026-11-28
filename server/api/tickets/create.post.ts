// server/api/tickets/create.post.ts
import { Resend } from 'resend'
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  // ===== VALIDATION =====
  if (!body?.name || !body?.email || !body?.subject || !body?.message) {
    throw createError({
      statusCode: 400,
      statusMessage: 'All fields are required: name, email, subject, message.'
    })
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Please provide a valid email address.'
    })
  }

  const allowedPriorities = ['low', 'normal', 'high', 'urgent']
  const priority = allowedPriorities.includes(body.priority) ? body.priority : 'normal'

  // ===== ENV CHECKS =====
  const supabaseUrl = config.public.supabaseUrl
  const supabaseServiceKey = config.supabaseServiceKey || process.env.SUPABASE_SERVICE_KEY
  const resendApiKey = config.resendApiKey || process.env.RESEND_API_KEY
  const toEmail = config.toEmail || 'info@yemars.ng'
  const siteUrl = config.public.siteUrl || 'https://yemars.ng'

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Supabase env vars missing:', {
      hasUrl: !!supabaseUrl,
      hasServiceKey: !!supabaseServiceKey
    })
    throw createError({
      statusCode: 500,
      statusMessage: 'Support system is not configured. Please email us directly at info@yemars.ng.'
    })
  }

  if (!resendApiKey) {
    console.error('RESEND_API_KEY is not set')
    throw createError({
      statusCode: 500,
      statusMessage: 'Email service is not configured. Please email us directly at info@yemars.ng.'
    })
  }

  // ===== SUPABASE CLIENT (service role — bypasses RLS) =====
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  })

  // ===== GENERATE TICKET NUMBER =====
  // Format: TKT-YYMMDD-XXXX (e.g. TKT-261128-0001)
  const now = new Date()
  const y = String(now.getFullYear()).slice(-2)
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const datePrefix = `TKT-${y}${m}${d}`

  const { count, error: countError } = await supabase
    .from('tickets')
    .select('id', { count: 'exact', head: true })
    .like('ticket_number', `${datePrefix}-%`)

  if (countError) {
    console.error('Error counting tickets:', countError)
  }

  const nextNumber = String((count || 0) + 1).padStart(4, '0')
  const ticketNumber = `${datePrefix}-${nextNumber}`

  // ===== ACCESS TOKEN (for customer magic link) =====
  const accessToken = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '')

  // ===== INSERT TICKET =====
  const { data: ticket, error: ticketError } = await supabase
    .from('tickets')
    .insert({
      ticket_number: ticketNumber,
      subject: body.subject,
      customer_name: body.name,
      customer_email: body.email,
      status: 'open',
      priority: priority,
      access_token: accessToken
    })
    .select()
    .single()

  if (ticketError || !ticket) {
    console.error('Error creating ticket:', ticketError)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create ticket. Please try again.'
    })
  }

  // ===== INSERT FIRST MESSAGE =====
  const { error: messageError } = await supabase
    .from('ticket_messages')
    .insert({
      ticket_id: ticket.id,
      sender_type: 'customer',
      sender_name: body.name,
      sender_email: body.email,
      body: body.message
    })

  if (messageError) {
    console.error('Error creating first message:', messageError)
    // Rollback: delete the ticket since the message failed
    await supabase.from('tickets').delete().eq('id', ticket.id)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create ticket. Please try again.'
    })
  }

  // ===== SEND EMAILS =====
  const resend = new Resend(resendApiKey)
  const customerPortalUrl = `${siteUrl}/support/ticket/${ticketNumber}?token=${accessToken}`

  // Email 1: Confirmation to customer
  const customerHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8f9ff;">
      <div style="background: white; border-radius: 12px; padding: 30px;">
        <div style="text-align: center; padding-bottom: 20px; border-bottom: 2px solid #0055FF;">
          <h1 style="color: #0A1F44; margin: 0; font-size: 22px;">YEMARS TECHNOLOGY</h1>
          <p style="color: #888; margin: 5px 0 0; font-size: 13px;">Support Center</p>
        </div>
        <div style="padding: 30px 0;">
          <h2 style="color: #0A1F44; font-size: 20px; margin: 0 0 15px;">Hi ${escapeHtml(body.name)},</h2>
          <p style="color: #555; line-height: 1.7; font-size: 15px;">
            Your support ticket has been created. We'll respond within 24 hours.
          </p>
          <div style="background: #f0f4ff; border-left: 4px solid #0055FF; padding: 15px; margin: 20px 0; border-radius: 6px;">
            <p style="margin: 0 0 8px; color: #666; font-size: 13px;">Ticket Number</p>
            <p style="margin: 0; color: #0055FF; font-size: 20px; font-weight: bold;">${ticketNumber}</p>
          </div>
          <p style="color: #555; line-height: 1.7; font-size: 15px;">
            <strong>Subject:</strong> ${escapeHtml(body.subject)}
          </p>
          <div style="background: #f8f9fa; border-radius: 8px; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #555; font-size: 14px; line-height: 1.7; white-space: pre-wrap;">${escapeHtml(body.message)}</p>
          </div>
          <p style="color: #555; line-height: 1.7; font-size: 15px;">
            To view the full conversation and reply, click the button below:
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${customerPortalUrl}" style="display: inline-block; background: linear-gradient(45deg, #0055FF, #6A0DAD); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 15px;">
              View Your Ticket
            </a>
          </div>
          <p style="color: #888; font-size: 13px; line-height: 1.6;">
            Or copy and paste this link into your browser:<br>
            <a href="${customerPortalUrl}" style="color: #0055FF; word-break: break-all;">${customerPortalUrl}</a>
          </p>
          <p style="color: #888; font-size: 13px; line-height: 1.6;">
            Keep this link private — anyone with it can view your ticket.
          </p>
        </div>
        <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; text-align: center;">
          <p style="color: #888; font-size: 12px; margin: 0;">
            Yemars Technology Nigeria · <a href="https://yemars.ng" style="color: #0055FF;">yemars.ng</a>
          </p>
        </div>
      </div>
    </div>
  `

  const customerText = `Hi ${body.name},

Your support ticket has been created.

Ticket Number: ${ticketNumber}
Subject: ${body.subject}

Your message:
${body.message}

To view your ticket and reply:
${customerPortalUrl}

Keep this link private.

Yemars Technology Nigeria
https://yemars.ng`

  // Email 2: Notification to admin
  const adminHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8f9ff;">
      <div style="background: white; border-radius: 12px; padding: 30px;">
        <h2 style="color: #0A1F44; margin: 0 0 15px;">New Support Ticket</h2>
        <p style="color: #555; margin: 0 0 20px;">A new ticket has been created.</p>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr><td style="padding: 8px 0; color: #888; font-size: 13px;">Ticket:</td><td style="padding: 8px 0; font-weight: bold;">${ticketNumber}</td></tr>
          <tr><td style="padding: 8px 0; color: #888; font-size: 13px;">Priority:</td><td style="padding: 8px 0; font-weight: bold;">${priority.toUpperCase()}</td></tr>
          <tr><td style="padding: 8px 0; color: #888; font-size: 13px;">From:</td><td style="padding: 8px 0;">${escapeHtml(body.name)} &lt;${escapeHtml(body.email)}&gt;</td></tr>
          <tr><td style="padding: 8px 0; color: #888; font-size: 13px;">Subject:</td><td style="padding: 8px 0;">${escapeHtml(body.subject)}</td></tr>
        </table>
        <div style="background: #f8f9fa; border-radius: 8px; padding: 15px; margin: 20px 0;">
          <p style="margin: 0; color: #555; font-size: 14px; line-height: 1.7; white-space: pre-wrap;">${escapeHtml(body.message)}</p>
        </div>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${siteUrl}/admin/tickets" style="display: inline-block; background: #0055FF; color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 15px;">
            Open in Admin Panel
          </a>
        </div>
      </div>
    </div>
  `

  try {
    // Send confirmation to customer
    const customerResult = await resend.emails.send({
      from: 'Yemars Support <support@yemars.ng>',
      to: body.email,
      replyTo: toEmail,
      subject: `[${ticketNumber}] Ticket Received — ${body.subject}`,
      html: customerHtml,
      text: customerText
    })

    if (customerResult.error) {
      console.error('Failed to send customer confirmation:', customerResult.error)
    }

    // Send notification to admin
    const adminResult = await resend.emails.send({
      from: 'Yemars Support <support@yemars.ng>',
      to: toEmail,
      replyTo: body.email,
      subject: `New Ticket ${ticketNumber} — ${body.subject}`,
      html: adminHtml
    })

    if (adminResult.error) {
      console.error('Failed to send admin notification:', adminResult.error)
    }
  } catch (emailError) {
    // Ticket is created; email failure is not fatal
    console.error('Email sending error:', emailError)
  }

  return {
    success: true,
    ticketNumber: ticketNumber,
    ticketId: ticket.id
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