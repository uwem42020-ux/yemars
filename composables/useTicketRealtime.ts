// composables/useTicketRealtime.ts
import { createClient } from '@supabase/supabase-js'
import { onBeforeUnmount, ref, watch } from 'vue'

export function useTicketRealtime(ticketId: string | null | undefined) {
  const newMessages = ref<any[]>([])
  const connected = ref(false)
  let channel: any = null
  let client: any = null

  const setup = () => {
    if (!ticketId) return

    const config = useRuntimeConfig()
    const supabaseUrl = String(config.public.supabaseUrl || '')
    const supabaseAnonKey = String(
      config.public.supabaseKey || config.public.supabaseAnonKey || ''
    )

    if (!supabaseUrl || !supabaseAnonKey) {
      console.warn('[realtime] Supabase URL or anon key missing')
      return
    }

    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    })

    channel = client
      .channel(`ticket-messages-${ticketId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'ticket_messages',
          filter: `ticket_id=eq.${ticketId}`
        },
        (payload: any) => {
          newMessages.value.push(payload.new)
        }
      )
      .subscribe((status: string) => {
        connected.value = status === 'SUBSCRIBED'
      })
  }

  const teardown = () => {
    if (channel && client) {
      client.removeChannel(channel)
    }
    channel = null
    client = null
    connected.value = false
  }

  watch(
    () => ticketId,
    (id) => {
      teardown()
      if (id) setup()
    },
    { immediate: true }
  )

  onBeforeUnmount(() => {
    teardown()
  })

  return { newMessages, connected, teardown }
}