<template>
  <div class="customer-ticket">
    <div class="container">
      <!-- Loading -->
      <div v-if="loading" class="state-card">
        <i class="fa-solid fa-spinner fa-spin"></i>
        <p>Loading your ticket...</p>
      </div>

      <!-- Error / Invalid token -->
      <div v-else-if="error" class="state-card error-card">
        <i class="fa-solid fa-lock"></i>
        <h2>Ticket Not Accessible</h2>
        <p>{{ error }}</p>
        <NuxtLink to="/support" class="btn-primary">Open a New Ticket</NuxtLink>
      </div>

      <!-- Ticket view -->
      <div v-else-if="ticket" class="ticket-wrapper">
        <!-- Header -->
        <div class="ticket-header">
          <div>
            <span class="ticket-label">Support Ticket</span>
            <h1>{{ ticket.ticket_number }}</h1>
            <p class="ticket-subject">{{ ticket.subject }}</p>
          </div>
          <div class="header-badges">
            <span class="status-badge" :class="`status-${ticket.status}`">
              {{ ticket.status }}
            </span>
          </div>
        </div>

        <!-- Thread -->
        <div class="thread">
          <div
            v-for="msg in messages"
            :key="msg.id"
            class="message"
            :class="`message-${msg.sender_type}`"
          >
            <div class="message-header">
              <div class="sender">
                <div class="sender-avatar" :class="`avatar-${msg.sender_type}`">
                  {{ msg.sender_type === 'admin' ? 'Y' : initials(msg.sender_name) }}
                </div>
                <div>
                  <strong>{{ msg.sender_name }}</strong>
                  <span class="sender-type">{{ msg.sender_type === 'admin' ? 'Yemars Support' : 'You' }}</span>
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
        <div class="reply-section">
          <h3>Add a Reply</h3>
          <form @submit.prevent="submitReply">
            <textarea
              v-model="replyBody"
              rows="5"
              placeholder="Type your reply here..."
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
              <i class="fa-solid fa-check-circle"></i> Reply sent!
            </div>
          </form>
        </div>

        <!-- Footer note -->
        <div class="ticket-footer">
          <p>
            <i class="fa-solid fa-shield-halved"></i>
            This page is private. Only you have access to this link. Keep it safe.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useTicketRealtime } from '~/composables/useTicketRealtime'

const route = useRoute()

const ticket = ref(null)
const messages = ref([])
const loading = ref(true)
const error = ref('')

const replyBody = ref('')
const attachmentFile = ref(null)
const sending = ref(false)
const replyError = ref('')
const replySuccess = ref(false)

const ticketNumber = computed(() => route.params.id)
const token = computed(() => route.query.token)

// Realtime: subscribe to new messages for this ticket
const { newMessages } = useTicketRealtime(
  computed(() => ticket.value?.id || null)
)

// When a new message arrives via realtime, append it to the list
watch(newMessages, (msgs) => {
  if (msgs.length > 0) {
    const latest = msgs[msgs.length - 1]
    // Avoid duplicates (e.g. from own reply that also reloads)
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

  if (!token.value) {
    error.value = 'This ticket link is missing its access token. Please check your email for the correct link.'
    loading.value = false
    return
  }

  try {
    const response = await $fetch('/api/tickets/get-customer-ticket', {
      method: 'POST',
      body: {
        ticketNumber: ticketNumber.value,
        token: token.value
      }
    })

    if (response.success) {
      ticket.value = response.ticket
      messages.value = response.messages
    } else {
      error.value = response.message || 'Ticket not found.'
    }
  } catch (err) {
    console.error('Load ticket error:', err)
    error.value = err?.data?.statusMessage || 'Could not load ticket. Please check the link from your email.'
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
    formData.append('token', token.value)
    formData.append('body', replyBody.value.trim())
    if (attachmentFile.value) {
      formData.append('attachment', attachmentFile.value)
    }

    await $fetch('/api/tickets/customer-reply', {
      method: 'POST',
      body: formData
    })

    replySuccess.value = true
    replyBody.value = ''
    attachmentFile.value = null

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

onMounted(() => {
  loadTicket()
})
</script>

<style scoped>
.customer-ticket {
  min-height: 100vh;
  padding: 140px 20px 60px;
  background: #f8f9ff;
}

.container {
  max-width: 850px;
  margin: 0 auto;
}

.state-card {
  background: white;
  border-radius: 16px;
  padding: 60px 30px;
  text-align: center;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}

.state-card i {
  font-size: 40px;
  color: #0055FF;
  margin-bottom: 15px;
}

.state-card p {
  color: #666;
  font-size: 15px;
  margin: 10px 0;
}

.error-card i {
  color: #c53030;
}

.error-card h2 {
  color: #0A1F44;
  font-size: 22px;
  margin: 10px 0;
}

.btn-primary {
  display: inline-block;
  margin-top: 20px;
  padding: 12px 28px;
  background: linear-gradient(45deg, #0055FF, #6A0DAD);
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
}

.ticket-wrapper {
  background: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}

.ticket-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  padding-bottom: 25px;
  border-bottom: 2px solid #f0f0f0;
  flex-wrap: wrap;
}

.ticket-label {
  display: inline-block;
  color: #888;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 6px;
}

.ticket-header h1 {
  color: #0A1F44;
  font-size: 26px;
  font-family: 'Courier New', monospace;
  margin: 0 0 6px;
}

.ticket-subject {
  color: #555;
  font-size: 15px;
  margin: 0;
}

.status-badge {
  padding: 6px 14px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  white-space: nowrap;
}

.status-open { background: #d1fae5; color: #065f46; }
.status-pending { background: #fef3c7; color: #92400e; }
.status-resolved { background: #dbeafe; color: #1e40af; }
.status-closed { background: #e2e8f0; color: #4a5568; }

.thread {
  padding: 30px 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.message {
  padding: 20px;
  border-radius: 12px;
  background: #f8f9ff;
}

.message-customer { border-left: 4px solid #6A0DAD; background: #faf5ff; }
.message-admin { border-left: 4px solid #0055FF; background: #f0f4ff; }

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  flex-wrap: wrap;
  gap: 10px;
}

.sender {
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
  flex-shrink: 0;
}

.avatar-customer { background: #6A0DAD; }
.avatar-admin { background: #0055FF; }

.sender strong {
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
  border: 1px solid #e0e0e0;
}

.attachment i { color: #0055FF; }
.attachment a { color: #0055FF; text-decoration: none; font-weight: 600; }
.attachment a:hover { text-decoration: underline; }

.reply-section {
  padding-top: 25px;
  border-top: 2px solid #f0f0f0;
}

.reply-section h3 {
  color: #0A1F44;
  font-size: 16px;
  margin: 0 0 15px;
}

.reply-section textarea {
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

.reply-section textarea:focus {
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
  max-width: 240px;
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

.ticket-footer {
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
  text-align: center;
}

.ticket-footer p {
  color: #888;
  font-size: 12px;
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

@media (max-width: 767px) {
  .customer-ticket {
    padding: 120px 15px 40px;
  }

  .ticket-wrapper {
    padding: 25px 20px;
  }

  .ticket-header h1 {
    font-size: 20px;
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