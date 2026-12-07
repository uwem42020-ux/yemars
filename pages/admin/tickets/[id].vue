<template>
  <div class="ticket-detail">
    <div class="container">
      <!-- Header -->
      <div class="page-header">
        <NuxtLink to="/admin/tickets" class="back-link">
          <i class="fa-solid fa-arrow-left"></i> Back to Tickets
        </NuxtLink>

        <div v-if="ticket" class="ticket-meta">
          <div>
            <h1>{{ ticket.ticket_number }}</h1>
            <p class="ticket-subject">{{ ticket.subject }}</p>
          </div>
          <div class="meta-badges">
            <span class="priority-badge" :class="`priority-${ticket.priority}`">
              {{ ticket.priority }}
            </span>
            <span class="status-badge" :class="`status-${ticket.status}`">
              {{ ticket.status }}
            </span>
          </div>
        </div>
      </div>

      <!-- Loading / Error -->
      <div v-if="loading" class="loading-state">
        <i class="fa-solid fa-spinner fa-spin"></i> Loading ticket...
      </div>

      <div v-else-if="error" class="error-state">
        <i class="fa-solid fa-exclamation-circle"></i>
        <p>{{ error }}</p>
        <NuxtLink to="/admin/tickets" class="retry-btn">Back to Tickets</NuxtLink>
      </div>

      <div v-else-if="ticket" class="ticket-layout">
        <!-- Main thread -->
        <div class="thread-section">
          <div class="customer-info">
            <div class="customer-avatar">{{ initials(ticket.customer_name) }}</div>
            <div>
              <h3>{{ ticket.customer_name }}</h3>
              <p>{{ ticket.customer_email }}</p>
            </div>
          </div>

          <div class="messages">
            <div
              v-for="msg in messages"
              :key="msg.id"
              class="message"
              :class="`message-${msg.sender_type}`"
            >
              <div class="message-header">
                <div class="message-sender">
                  <div class="sender-avatar" :class="`avatar-${msg.sender_type}`">
                    {{ msg.sender_type === 'admin' ? 'Y' : initials(msg.sender_name) }}
                  </div>
                  <div>
                    <strong>{{ msg.sender_name }}</strong>
                    <span class="sender-type">{{ msg.sender_type === 'admin' ? 'Admin' : 'Customer' }}</span>
                  </div>
                </div>
                <span class="message-date">{{ formatDate(msg.created_at) }}</span>
              </div>
              <div class="message-body">
                <p style="white-space: pre-wrap;">{{ msg.body }}</p>
                <div v-if="msg.attachment_url" class="attachment">
                  <i class="fa-solid fa-paperclip"></i>
                  <a :href="msg.attachment_url" target="_blank" rel="noopener noreferrer">
                    {{ msg.attachment_name || 'Attachment' }}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Reply form -->
          <div class="reply-form-wrapper">
            <h3>Reply to Ticket</h3>
            <form @submit.prevent="submitReply">
              <textarea
                v-model="replyBody"
                rows="5"
                placeholder="Type your reply..."
                :disabled="sending"
              ></textarea>

              <div class="reply-actions">
                <div class="attach-section">
                  <label for="attachment" class="attach-label">
                    <i class="fa-solid fa-paperclip"></i>
                    {{ attachmentFile ? attachmentFile.name : 'Attach file (optional)' }}
                  </label>
                  <input
                    id="attachment"
                    type="file"
                    @change="handleFileChange"
                    :disabled="sending"
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                  >
                  <button
                    v-if="attachmentFile"
                    type="button"
                    @click="removeAttachment"
                    class="remove-attachment"
                  >
                    <i class="fa-solid fa-times"></i>
                  </button>
                </div>

                <button type="submit" :disabled="sending || !replyBody.trim()" class="send-btn">
                  <span v-if="!sending">
                    <i class="fa-solid fa-paper-plane"></i> Send Reply
                  </span>
                  <span v-else>
                    <i class="fa-solid fa-spinner fa-spin"></i> Sending...
                  </span>
                </button>
              </div>

              <div v-if="replyError" class="error-box">
                <i class="fa-solid fa-exclamation-circle"></i> {{ replyError }}
              </div>
              <div v-if="replySuccess" class="success-box">
                <i class="fa-solid fa-check-circle"></i> Reply sent successfully!
              </div>
            </form>
          </div>
        </div>

        <!-- Sidebar: status change -->
        <div class="sidebar">
          <div class="sidebar-card">
            <h4>Ticket Details</h4>
            <div class="detail-row">
              <span class="label">Status</span>
              <select v-model="newStatus" @change="updateStatus" :disabled="updatingStatus">
                <option value="open">Open</option>
                <option value="pending">Pending</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div class="detail-row">
              <span class="label">Priority</span>
              <span class="value">{{ ticket.priority }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Created</span>
              <span class="value">{{ formatDate(ticket.created_at) }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Updated</span>
              <span class="value">{{ formatDate(ticket.updated_at) }}</span>
            </div>
          </div>

          <div class="sidebar-card">
            <h4>Customer</h4>
            <p><strong>{{ ticket.customer_name }}</strong></p>
            <p><a :href="`mailto:${ticket.customer_email}`">{{ ticket.customer_email }}</a></p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTicketRealtime } from '~/composables/useTicketRealtime'

const route = useRoute()
const router = useRouter()
const supabase = useSupabaseClient()

const ticket = ref(null)
const messages = ref([])
const loading = ref(true)
const error = ref('')

const replyBody = ref('')
const attachmentFile = ref(null)
const sending = ref(false)
const replyError = ref('')
const replySuccess = ref(false)

const newStatus = ref('open')
const updatingStatus = ref(false)

const ticketNumber = computed(() => route.params.id)

// Realtime: subscribe to new messages for this ticket
const { newMessages } = useTicketRealtime(
  computed(() => ticket.value?.id || null)
)

// When a new message arrives via realtime, append it to the list
watch(newMessages, (msgs) => {
  if (msgs.length > 0) {
    const latest = msgs[msgs.length - 1]
    const exists = messages.value.some((m) => m.id === latest.id)
    if (!exists) {
      messages.value.push(latest)
    }
  }
}, { deep: true })

const initials = (name) => {
  if (!name) return '?'
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const loadTicket = async () => {
  loading.value = true
  error.value = ''

  try {
    // Load ticket
    const { data: t, error: tErr } = await supabase
      .from('tickets')
      .select('*')
      .eq('ticket_number', ticketNumber.value)
      .single()

    if (tErr || !t) {
      error.value = 'Ticket not found.'
      return
    }

    ticket.value = t
    newStatus.value = t.status

    // Load messages
    const { data: msgs, error: mErr } = await supabase
      .from('ticket_messages')
      .select('*')
      .eq('ticket_id', t.id)
      .order('created_at', { ascending: true })

    if (!mErr && msgs) {
      messages.value = msgs
    }
  } catch (err) {
    console.error('Load ticket error:', err)
    error.value = 'Failed to load ticket.'
  } finally {
    loading.value = false
  }
}

const handleFileChange = (e) => {
  const file = e.target.files?.[0]
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      replyError.value = 'File too large. Max 5MB.'
      attachmentFile.value = null
      return
    }
    attachmentFile.value = file
    replyError.value = ''
  }
}

const removeAttachment = () => {
  attachmentFile.value = null
}

const submitReply = async () => {
  if (!replyBody.value.trim()) return

  sending.value = true
  replyError.value = ''
  replySuccess.value = false

  try {
    const formData = new FormData()
    formData.append('ticketNumber', ticketNumber.value)
    formData.append('body', replyBody.value.trim())
    if (attachmentFile.value) {
      formData.append('attachment', attachmentFile.value)
    }

    await $fetch('/api/tickets/reply', {
      method: 'POST',
      body: formData
    })

    replySuccess.value = true
    replyBody.value = ''
    attachmentFile.value = null

    // Reload messages
    await loadTicket()

    setTimeout(() => {
      replySuccess.value = false
    }, 3000)
  } catch (err) {
    console.error('Reply error:', err)
    replyError.value = err?.data?.statusMessage || 'Failed to send reply.'
  } finally {
    sending.value = false
  }
}

const updateStatus = async () => {
  updatingStatus.value = true
  try {
    const { error: uErr } = await supabase
      .from('tickets')
      .update({ status: newStatus.value })
      .eq('id', ticket.value.id)

    if (uErr) {
      console.error('Status update error:', uErr)
      alert('Failed to update status')
      newStatus.value = ticket.value.status
      return
    }

    ticket.value.status = newStatus.value
  } finally {
    updatingStatus.value = false
  }
}

onMounted(() => {
  loadTicket()
})
</script>

<style scoped>
.ticket-detail {
  min-height: 100vh;
  padding: 150px 20px 60px;
  background: #f8f9ff;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 30px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #0055FF;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 15px;
}

.back-link:hover {
  text-decoration: underline;
}

.ticket-meta {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  flex-wrap: wrap;
}

.ticket-meta h1 {
  color: #0A1F44;
  font-size: 28px;
  margin: 0 0 5px;
  font-family: 'Courier New', monospace;
}

.ticket-subject {
  color: #666;
  font-size: 15px;
  margin: 0;
}

.meta-badges {
  display: flex;
  gap: 8px;
}

.priority-badge,
.status-badge {
  padding: 6px 14px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
}

.priority-low { background: #e2e8f0; color: #4a5568; }
.priority-normal { background: #dbeafe; color: #1e40af; }
.priority-high { background: #fed7aa; color: #9a3412; }
.priority-urgent { background: #fecaca; color: #991b1b; }

.status-open { background: #d1fae5; color: #065f46; }
.status-pending { background: #fef3c7; color: #92400e; }
.status-resolved { background: #dbeafe; color: #1e40af; }
.status-closed { background: #e2e8f0; color: #4a5568; }

.loading-state,
.error-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}

.loading-state { color: #0055FF; }
.error-state { color: #c53030; }
.error-state i { font-size: 40px; margin-bottom: 15px; }
.retry-btn {
  display: inline-block;
  margin-top: 15px;
  padding: 10px 24px;
  background: #0055FF;
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 600;
}

.ticket-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 25px;
}

.thread-section {
  background: white;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 15px;
  padding-bottom: 20px;
  border-bottom: 2px solid #f0f0f0;
  margin-bottom: 25px;
}

.customer-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0055FF, #6A0DAD);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 18px;
}

.customer-info h3 {
  margin: 0 0 3px;
  color: #0A1F44;
  font-size: 16px;
}

.customer-info p {
  margin: 0;
  color: #888;
  font-size: 13px;
}

.messages {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 30px;
}

.message {
  padding: 20px;
  border-radius: 12px;
  background: #f8f9ff;
}

.message-customer { border-left: 4px solid #6A0DAD; }
.message-admin { background: #f0f4ff; border-left: 4px solid #0055FF; }

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  flex-wrap: wrap;
  gap: 10px;
}

.message-sender {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sender-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  color: white;
}

.avatar-customer { background: #6A0DAD; }
.avatar-admin { background: #0055FF; }

.message-sender strong {
  display: block;
  color: #0A1F44;
  font-size: 14px;
}

.sender-type {
  font-size: 11px;
  color: #888;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.message-date {
  color: #888;
  font-size: 12px;
}

.message-body p {
  margin: 0;
  color: #333;
  line-height: 1.7;
  font-size: 14px;
}

.attachment {
  margin-top: 12px;
  padding: 10px 14px;
  background: white;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.attachment i { color: #0055FF; }
.attachment a { color: #0055FF; text-decoration: none; font-weight: 600; }
.attachment a:hover { text-decoration: underline; }

.reply-form-wrapper {
  padding-top: 20px;
  border-top: 2px solid #f0f0f0;
}

.reply-form-wrapper h3 {
  color: #0A1F44;
  font-size: 16px;
  margin: 0 0 15px;
}

.reply-form-wrapper textarea {
  width: 100%;
  padding: 14px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  min-height: 110px;
  margin-bottom: 15px;
  box-sizing: border-box;
}

.reply-form-wrapper textarea:focus {
  outline: none;
  border-color: #0055FF;
  box-shadow: 0 0 0 3px rgba(0,85,255,0.1);
}

.reply-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
}

.attach-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.attach-section input[type="file"] {
  display: none;
}

.attach-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #f0f4ff;
  color: #0055FF;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  transition: all 0.3s ease;
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.attach-label:hover {
  background: #0055FF;
  color: white;
}

.remove-attachment {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #ff4444;
  color: white;
  border: none;
  cursor: pointer;
  font-size: 12px;
}

.send-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 26px;
  background: linear-gradient(45deg, #0055FF, #6A0DAD);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.send-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(0,85,255,0.3);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error-box,
.success-box {
  margin-top: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.error-box { background: #fff5f5; color: #c53030; border-left: 4px solid #e53e3e; }
.success-box { background: #f0fff4; color: #22543d; border-left: 4px solid #10b981; }

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.sidebar-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}

.sidebar-card h4 {
  color: #0A1F44;
  font-size: 14px;
  margin: 0 0 15px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-row .label {
  color: #888;
  font-size: 13px;
}

.detail-row .value {
  color: #0A1F44;
  font-weight: 500;
}

.detail-row select {
  padding: 6px 10px;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  font-size: 13px;
  background: white;
  cursor: pointer;
  font-family: inherit;
}

.sidebar-card p {
  margin: 0 0 8px;
  font-size: 14px;
}

.sidebar-card a {
  color: #0055FF;
  text-decoration: none;
  word-break: break-all;
}

.sidebar-card a:hover {
  text-decoration: underline;
}

@media (max-width: 991px) {
  .ticket-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 767px) {
  .ticket-detail {
    padding: 120px 15px 40px;
  }

  .ticket-meta h1 {
    font-size: 22px;
  }

  .thread-section {
    padding: 20px;
  }

  .reply-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .send-btn {
    width: 100%;
    justify-content: center;
  }
}
</style>