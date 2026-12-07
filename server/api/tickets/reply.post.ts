// server/api/tickets/reply.post.ts
import { Resend } from 'resend'
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()

  const supabaseUrl = config.public.supabaseUrl
  const supabaseServiceKey = config.supabaseServiceKey || process.env.SUPABASE_SERVICE_KEY
  const resendApiKey = config.resendApiKey || process.env.RESEND_API_KEY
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
  const body = fields.body

  if (!ticketNumber || !body) {
    throw createError({ statusCode: 400, statusMessage: 'Ticket number and message are required.' })
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  })

  // ===== FIND TICKET =====
  const { data: ticket, error: ticketError } = await supabase
    .from('tickets')
    .select('*')
    .eq('ticket_number', ticketNumber)
    .single()

  if (ticketError || !ticket) {
    throw createError({ statusCode: 404, statusMessage: 'Ticket not found.' })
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

    // Create a signed URL (valid for 30 days)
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
      sender_type: 'admin',
      sender_name: 'Yemars Support',
      sender_email: 'info@yemars.ng',
      body: body,
      attachment_url: attachmentUrl,
      attachment_name: attachmentName
    })

  if (messageError) {
    console.error('Insert message error:', messageError)
    throw createError({ statusCode: 500, statusMessage: 'Failed to save reply.' })
  }

  // ===== UPDATE TICKET (bump status to pending unless it's closed) =====
  const newStatus = ticket.status === 'closed' ? 'open' : ticket.status
  await supabase
    .from('tickets')
    .update({ status: newStatus })
    .eq('id', ticket.id)

  // ===== SEND EMAIL TO CUSTOMER =====
  const resend = new Resend(resendApiKey)
  const customerPortalUrl = `${siteUrl}/support/ticket/${ticketNumber}?token=${ticket.access_token}`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f8f9ff;">
      <div style="background: white; border-radius: 12px; padding: 30px;">
        <div style="text-align: center; padding-bottom: 20px; border-bottom: 2px solid #0055FF;">
          <h1 style="color: #0A1F44; margin: 0; font-size: 22px;">YEMARS TECHNOLOGY</h1>
          <p style="color: #888; margin: 5px 0 0; font-size: 13px;">Support Center</p>
        </div>
        <div style="padding: 30px 0;">
          <h2 style="color: #0A1F44; font-size: 20px; margin: 0 0 15px;">Hi ${escapeHtml(ticket.customer_name)},</h2>
          <p style="color: #555; line-height: 1.7; font-size: 15px;">
            You have a new reply on your support ticket <strong>${ticketNumber}</strong>.
          </p>
          <div style="background: #f0f4ff; border-left: 4px solid #0055FF; padding: 15px; margin: 20px 0; border-radius: 6px;">
            <p style="margin: 0 0 8px; color: #666; font-size: 13px;">Reply from Yemars Support:</p>
            <p style="margin: 0; color: #333; font-size: 14px; line-height: 1.7; white-space: pre-wrap;">${escapeHtml(body)}</p>
            ${attachmentName ? `<p style="margin: 12px 0 0; color: #0055FF; font-size: 13px;"><strong>📎 Attachment:</strong> ${escapeHtml(attachmentName)}</p>` : ''}
          </div>
          <p style="color: #555; line-height: 1.7; font-size: 15px;">
            To view the full conversation and reply, click the button below:
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${customerPortalUrl}" style="display: inline-block; background: linear-gradient(45deg, #0055FF, #6A0DAD); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 15px;">
              View Your Ticket
            </a>
          </div>
        </div>
        <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; text-align: center;">
          <p style="color: #888; font-size: 12px; margin: 0;">
            Yemars Technology Nigeria · <a href="https://yemars.ng" style="color: #0055FF;">yemars.ng</a>
          </p>
        </div>
      </div>
    </div>
  `

  const text = `Hi ${ticket.customer_name},

You have a new reply on your support ticket ${ticketNumber}.

Reply from Yemars Support:
${body}
${attachmentName ? `\nAttachment: ${attachmentName}` : ''}

View your ticket:
${customerPortalUrl}

Yemars Technology Nigeria
https://yemars.ng`

  try {
    const result = await resend.emails.send({
      from: 'Yemars Support <support@yemars.ng>',
      to: ticket.customer_email,
      replyTo: 'info@yemars.ng',
      subject: `[${ticketNumber}] New reply from Yemars Support`,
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