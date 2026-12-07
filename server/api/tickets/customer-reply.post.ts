// server/api/tickets/customer-reply.post.ts
import { Resend } from 'resend'
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()

  const supabaseUrl = config.public.supabaseUrl
  const supabaseServiceKey = config.supabaseServiceKey || process.env.SUPABASE_SERVICE_KEY
  const resendApiKey = config.resendApiKey || process.env.RESEND_API_KEY
  const toEmail = config.toEmail || 'info@yemars.ng'
  const siteUrl = config.public.siteUrl || 'https://yemars.ng'

  if (!supabaseUrl || !supabaseServiceKey) {
    throw createError({ statusCode: 500, statusMessage: 'Supabase is not configured.' })
  }

  if (!resendApiKey) {
    throw createError({ statusCode: 500, statusMessage: 'Email service is not configured.' })
  }

  // Parse multipart form data (for file attachment)
  const formData = await readMultipartFormData(event)
  if (!formData) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid form data.' })
  }

  const fields: Record<string, string> = {}
  let attachmentFile: { filename: string; data: Buffer; type: string } | null = null

  for (const part of formData) {
    if (part.name === 'attachment' && part.filename) {
      attachmentFile = {
        filename: part.filename,
        data: part.data,
        type: part.type || 'application/octet-stream'
      }
    } else if (part.name) {
      fields[part.name] = part.data.toString('utf-8')
    }
  }

  const ticketNumber = fields.ticketNumber
  const token = fields.token
  const body = fields.body

  if (!ticketNumber || !token || !body) {
    throw createError({ statusCode: 400, statusMessage: 'Ticket number, token, and message are required.' })
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  })

  // ===== FIND TICKET + VALIDATE TOKEN =====
  const { data: ticket, error: ticketError } = await supabase
    .from('tickets')
    .select('*')
    .eq('ticket_number', ticketNumber)
    .single()

  if (ticketError || !ticket) {
    throw createError({ statusCode: 404, statusMessage: 'Ticket not found.' })
  }

  if (ticket.access_token !== token) {
    throw createError({ statusCode: 403, statusMessage: 'Invalid access token.' })
  }

  // ===== UPLOAD ATTACHMENT (if any) =====
  let attachmentUrl: string | null = null
  let attachmentName: string | null = null

  if (attachmentFile) {
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (attachmentFile.data.length > maxSize) {
      throw createError({ statusCode: 400, statusMessage: 'File too large. Max 5MB.' })
    }

    const timestamp = Date.now()
    const safeName = attachmentFile.filename.replace(/[^a-zA-Z0-9.\-_]/g, '_')
    const storagePath = `${ticket.id}/${timestamp}-${safeName}`

    const { error: uploadError } = await supabase.storage
      .from('ticket-attachments')
      .upload(storagePath, attachmentFile.data, {
        contentType: attachmentFile.type,
        upsert: false
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      throw createError({ statusCode: 500, statusMessage: 'Failed to upload attachment.' })
    }

    const { data: signedUrlData, error: signedUrlError } = await supabase.storage
      .from('ticket-attachments')
      .createSignedUrl(storagePath, 60 * 60 * 24 * 30)

    if (!signedUrlError && signedUrlData) {
      attachmentUrl = signedUrlData.signedUrl
      attachmentName = attachmentFile.filename
    }
  }

  // ===== INSERT MESSAGE =====
  const { error: messageError } = await supabase
    .from('ticket_messages')
    .insert({
      ticket_id: ticket.id,
      sender_type: 'customer',
      sender_name: ticket.customer_name,
      sender_email: ticket.customer_email,
      body: body,
      attachment_url: attachmentUrl,
      attachment_name: attachmentName
    })

  if (messageError) {
    console.error('Insert message error:', messageError)
    throw createError({ statusCode: 500, statusMessage: 'Failed to save reply.' })
  }

  // ===== UPDATE TICKET STATUS =====
  const newStatus = ticket.status === 'closed' ? 'open' : ticket.status
  await supabase
    .from('tickets')
    .update({ status: newStatus })
    .eq('id', ticket.id)

  // ===== SEND EMAIL TO ADMIN =====
  const resend = new Resend(resendApiKey)
  const adminTicketUrl = `${siteUrl}/admin/tickets/${ticketNumber}`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8f9ff;">
      <div style="background: white; border-radius: 12px; padding: 30px;">
        <h2 style="color: #0A1F44; margin: 0 0 15px;">New Reply on ${ticketNumber}</h2>
        <p style="color: #555; margin: 0 0 20px;">The customer has replied to their ticket.</p>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr><td style="padding: 8px 0; color: #888; font-size: 13px;">Ticket:</td><td style="padding: 8px 0; font-weight: bold;">${ticketNumber}</td></tr>
          <tr><td style="padding: 8px 0; color: #888; font-size: 13px;">From:</td><td style="padding: 8px 0;">${escapeHtml(ticket.customer_name)} &lt;${escapeHtml(ticket.customer_email)}&gt;</td></tr>
          <tr><td style="padding: 8px 0; color: #888; font-size: 13px;">Subject:</td><td style="padding: 8px 0;">${escapeHtml(ticket.subject)}</td></tr>
        </table>
        <div style="background: #f8f9fa; border-radius: 8px; padding: 15px; margin: 20px 0;">
          <p style="margin: 0; color: #555; font-size: 14px; line-height: 1.7; white-space: pre-wrap;">${escapeHtml(body)}</p>
          ${attachmentName ? `<p style="margin: 12px 0 0; color: #0055FF; font-size: 13px;"><strong>Attachment:</strong> ${escapeHtml(attachmentName)}</p>` : ''}
        </div>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${adminTicketUrl}" style="display: inline-block; background: #0055FF; color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 15px;">
            Open in Admin Panel
          </a>
        </div>
      </div>
    </div>
  `

  const text = `New reply on ticket ${ticketNumber}

From: ${ticket.customer_name} <${ticket.customer_email}>
Subject: ${ticket.subject}

${body}
${attachmentName ? `\nAttachment: ${attachmentName}` : ''}

Open in admin panel:
${adminTicketUrl}`

  try {
    const result = await resend.emails.send({
      from: 'Yemars Support <support@yemars.ng>',
      to: toEmail,
      replyTo: ticket.customer_email,
      subject: `[${ticketNumber}] New reply from customer`,
      html,
      text
    })

    if (result.error) {
      console.error('Email send error:', result.error)
    }
  } catch (emailError) {
    console.error('Email sending error:', emailError)
  }

  return { success: true }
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