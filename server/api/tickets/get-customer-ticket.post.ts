// server/api/tickets/get-customer-ticket.post.ts
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  if (!body?.ticketNumber || !body?.token) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Ticket number and access token are required.'
    })
  }

  const supabaseUrl = config.public.supabaseUrl
  const supabaseServiceKey = config.supabaseServiceKey || process.env.SUPABASE_SERVICE_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Supabase env vars missing')
    throw createError({
      statusCode: 500,
      statusMessage: 'Support system is not configured.'
    })
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  })

  // ===== FIND TICKET BY NUMBER =====
  const { data: ticket, error: ticketError } = await supabase
    .from('tickets')
    .select('*')
    .eq('ticket_number', body.ticketNumber)
    .single()

  if (ticketError || !ticket) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Ticket not found. Please check the link in your email.'
    })
  }

  // ===== VERIFY TOKEN =====
  if (ticket.access_token !== body.token) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Invalid access token. This link may be incorrect or expired.'
    })
  }

  // ===== LOAD MESSAGES =====
  const { data: messages, error: messagesError } = await supabase
    .from('ticket_messages')
    .select('id, sender_type, sender_name, body, attachment_url, attachment_name, created_at')
    .eq('ticket_id', ticket.id)
    .order('created_at', { ascending: true })

  if (messagesError) {
    console.error('Load messages error:', messagesError)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load ticket messages.'
    })
  }

  // ===== RETURN (strip sensitive fields) =====
  return {
    success: true,
    ticket: {
      ticket_number: ticket.ticket_number,
      subject: ticket.subject,
      status: ticket.status,
      priority: ticket.priority,
      customer_name: ticket.customer_name,
      created_at: ticket.created_at,
      updated_at: ticket.updated_at
    },
    messages: messages || []
  }
})